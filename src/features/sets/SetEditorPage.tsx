import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { useGetFoldersQuery } from '@/features/library/foldersApi';
import {
  useCreateSetMutation,
  useGetCategoriesQuery,
  useGetSetByIdQuery,
  useUpdateSetMutation,
  type CardInputPayload,
  type CreateSetPayload,
  type UpdateSetPayload,
} from '@/features/library/setsApi';
import type { CefrLevel } from '@/features/user/meApi';
import { getApiErrorMessage } from '@/types/api';
import { BulkImportDialog } from './components/BulkImportDialog';
import {
  setEditorSchema,
  type CardFormItem,
  type SetEditorFormValues,
} from './schemas/setEditorSchema';

interface SetEditorPageProps {
  mode: 'create' | 'edit';
}

const CEFR_LEVELS: ReadonlyArray<CefrLevel> = ['A1', 'A2', 'B1', 'B2', 'C1'];

function createEmptyCard(): CardFormItem {
  return {
    term: '',
    definition: '',
    ipa: '',
    partOfSpeech: '',
    exampleSentence: '',
  };
}

function isBlankCard(card: CardFormItem): boolean {
  return (
    !card.term.trim() &&
    !card.definition.trim() &&
    !(card.ipa ?? '').trim() &&
    !(card.exampleSentence ?? '').trim()
  );
}

function SetEditorSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1040px] space-y-6 px-4 py-8 sm:px-10">
      <div className="h-4 w-24 animate-pulse rounded bg-gallery" />
      <div className="flex items-center justify-between">
        <div className="h-9 w-56 animate-pulse rounded bg-gallery" />
        <div className="h-9 w-36 animate-pulse rounded-full bg-gallery" />
      </div>
      <div className="h-56 animate-pulse rounded-xl border border-border bg-background" />
      <div className="h-44 animate-pulse rounded-xl border border-border bg-background" />
      <div className="h-44 animate-pulse rounded-xl border border-border bg-background" />
    </div>
  );
}

export function SetEditorPage({ mode }: SetEditorPageProps) {
  const isEditMode = mode === 'edit';
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [bulkOpen, setBulkOpen] = useState(false);

  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: folders = [] } = useGetFoldersQuery(undefined, {
    skip: isEditMode,
  });

  const {
    data: existingSet,
    isLoading: isLoadingSet,
    isError: isSetError,
  } = useGetSetByIdQuery(id ?? '', {
    skip: !isEditMode || !id,
  });

  const [createSet, { isLoading: isCreating }] = useCreateSetMutation();
  const [updateSet, { isLoading: isUpdating }] = useUpdateSetMutation();
  const isSaving = isCreating || isUpdating;

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<SetEditorFormValues>({
    resolver: zodResolver(setEditorSchema),
    defaultValues: {
      title: '',
      description: '',
      categoryId: '',
      folderId: '',
      cefrLevel: '',
      visibility: 'PRIVATE',
      cards: [createEmptyCard(), createEmptyCard()],
    },
  });

  const { fields, append, remove, move, replace } = useFieldArray({
    control,
    name: 'cards',
  });

  // Đổ dữ liệu hiện có vào form khi mở chế độ chỉnh sửa
  useEffect(() => {
    if (!isEditMode || !existingSet) return;

    reset({
      title: existingSet.title,
      description: existingSet.description ?? '',
      categoryId: existingSet.category?.id ?? '',
      folderId: '',
      cefrLevel: existingSet.cefrLevel ?? '',
      visibility: existingSet.visibility,
      cards:
        existingSet.cards.length >= 2
          ? existingSet.cards.map((card) => ({
              cardId: card.id,
              term: card.term,
              definition: card.definition,
              ipa: card.ipa ?? '',
              partOfSpeech: card.partOfSpeech ?? '',
              exampleSentence: card.exampleSentence ?? '',
            }))
          : [createEmptyCard(), createEmptyCard()],
    });
  }, [isEditMode, existingSet, reset]);

  const handleBulkImport = (importedCards: CardFormItem[]) => {
    const currentCards = getValues('cards');
    const nonEmptyCards = currentCards.filter((card) => !isBlankCard(card));
    const combined = [...nonEmptyCards, ...importedCards];

    if (combined.length > 200) {
      replace(combined.slice(0, 200));
      toast.warning(
        'Mỗi bộ thẻ tối đa 200 thẻ. Danh sách đã được cắt về 200 thẻ đầu tiên.',
      );
      return;
    }

    replace(combined);
    toast.success(`Đã thêm ${importedCards.length} thẻ từ vựng`);
  };

  const onSubmit = async (values: SetEditorFormValues) => {
    const existingCardMap = new Map(
      (existingSet?.cards ?? []).map((c) => [c.id, c]),
    );

    const cleanedCards: CardInputPayload[] = values.cards.map((card) => {
      const prevCard = card.cardId ? existingCardMap.get(card.cardId) : null;
      return {
        ...(card.cardId ? { id: card.cardId } : {}),
        term: card.term.trim(),
        definition: card.definition.trim(),
        ...(card.ipa?.trim() ? { ipa: card.ipa.trim() } : {}),
        ...(card.partOfSpeech?.trim()
          ? { partOfSpeech: card.partOfSpeech.trim() }
          : {}),
        ...(card.exampleSentence?.trim()
          ? { exampleSentence: card.exampleSentence.trim() }
          : {}),
        ...(prevCard?.imageUrl ? { imageUrl: prevCard.imageUrl } : {}),
        ...(prevCard?.note ? { note: prevCard.note } : {}),
      };
    });

    const trimmedDescription = values.description?.trim() ?? '';
    const basePayload = {
      title: values.title.trim(),
      ...(isEditMode
        ? { description: trimmedDescription }
        : trimmedDescription
          ? { description: trimmedDescription }
          : {}),
      ...(values.categoryId ? { categoryId: values.categoryId } : {}),
      ...(values.cefrLevel ? { cefrLevel: values.cefrLevel } : {}),
      visibility: values.visibility,
      cards: cleanedCards,
    };

    try {
      if (isEditMode) {
        if (!id) return;
        const payload: UpdateSetPayload = {
          id,
          ...basePayload,
        };
        const updated = await updateSet(payload).unwrap();
        toast.success('Đã lưu thay đổi bộ thẻ');
        void navigate(`/sets/${updated.id}`);
      } else {
        const payload: CreateSetPayload = {
          ...basePayload,
          ...(values.folderId ? { folderId: values.folderId } : {}),
        };
        const created = await createSet(payload).unwrap();
        toast.success('Đã tạo bộ thẻ mới thành công');
        void navigate(`/sets/${created.id}`);
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể lưu bộ thẻ. Vui lòng thử lại.'),
      );
    }
  };

  if (isEditMode && isLoadingSet) {
    return <SetEditorSkeleton />;
  }

  if (isEditMode && (isSetError || !existingSet || !existingSet.isOwner)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
          {existingSet && !existingSet.isOwner
            ? 'Bạn không có quyền chỉnh sửa bộ thẻ này'
            : 'Không tìm thấy bộ thẻ'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Bộ thẻ có thể đã bị xóa hoặc thuộc quyền sở hữu của người dùng khác.
        </p>
        <Link
          to="/library"
          className={`${buttonVariants({ variant: 'outline' })} mt-6`}
        >
          Quay lại thư viện
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-8 sm:px-10">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Breadcrumb + Header */}
        <Link
          to={isEditMode && id ? `/sets/${id}` : '/library'}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.8} />
          <span>{isEditMode ? 'Chi tiết bộ thẻ' : 'Thư viện'}</span>
        </Link>

        <section className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-heading text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
              {isEditMode ? 'Chỉnh sửa bộ thẻ' : 'Tạo bộ thẻ mới'}
            </h1>
            <p className="mt-1 text-sm text-foreground-soft tabular-nums">
              {fields.length} thẻ từ vựng · Tối thiểu 2 thẻ để lưu
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
            >
              <Upload className="size-3.5" strokeWidth={1.8} />
              Nhập nhanh (Paste / CSV)
            </button>

            <Link
              to="/ai/generate"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-[13px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
            >
              <Sparkles className="size-3.5 text-brand" strokeWidth={1.8} />
              Tạo thẻ bằng AI
            </Link>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2 text-[13px] font-medium text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {isSaving && <Loader2 className="size-3.5 animate-spin" />}
              {isEditMode ? 'Lưu thay đổi' : 'Lưu bộ thẻ'}
            </button>
          </div>
        </section>

        {/* Metadata Card */}
        <section className="mt-6 rounded-xl border border-border bg-background p-5 sm:p-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="set-title"
                className="mb-1.5 block text-[13px] font-medium text-foreground"
              >
                Tiêu đề bộ thẻ <span className="text-destructive">*</span>
              </label>
              <input
                id="set-title"
                type="text"
                placeholder="VD: Từ vựng IELTS Reading chủ đề Công nghệ"
                aria-invalid={Boolean(errors.title)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                {...register('title')}
              />
              {errors.title && (
                <p role="alert" className="mt-1.5 text-xs text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="set-description"
                className="mb-1.5 block text-[13px] font-medium text-foreground"
              >
                Mô tả ngắn (không bắt buộc)
              </label>
              <textarea
                id="set-description"
                rows={2}
                placeholder="Mô tả mục tiêu học hoặc nguồn từ vựng..."
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                {...register('description')}
              />
              {errors.description && (
                <p role="alert" className="mt-1 text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div
              className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${isEditMode ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}
            >
              {/* Chủ đề */}
              <div>
                <label
                  htmlFor="set-category"
                  className="mb-1.5 block text-[13px] font-medium text-foreground"
                >
                  Chủ đề
                </label>
                <select
                  id="set-category"
                  className="h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                  {...register('categoryId')}
                >
                  <option value="">Chọn chủ đề</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Trình độ CEFR */}
              <div>
                <label
                  htmlFor="set-cefr"
                  className="mb-1.5 block text-[13px] font-medium text-foreground"
                >
                  Trình độ
                </label>
                <select
                  id="set-cefr"
                  className="h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                  {...register('cefrLevel')}
                >
                  <option value="">Tất cả trình độ</option>
                  {CEFR_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quyền riêng tư */}
              <div>
                <label
                  htmlFor="set-visibility"
                  className="mb-1.5 block text-[13px] font-medium text-foreground"
                >
                  Quyền riêng tư
                </label>
                <select
                  id="set-visibility"
                  className="h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                  {...register('visibility')}
                >
                  <option value="PRIVATE">Riêng tư (chỉ mình tôi)</option>
                  <option value="PUBLIC">Công khai (cộng đồng)</option>
                </select>
              </div>

              {/* Thư mục (chỉ hiện khi tạo mới) */}
              {!isEditMode && (
                <div>
                  <label
                    htmlFor="set-folder"
                    className="mb-1.5 block text-[13px] font-medium text-foreground"
                  >
                    Thư mục
                  </label>
                  <select
                    id="set-folder"
                    className="h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                    {...register('folderId')}
                  >
                    <option value="">Không thêm vào thư mục</option>
                    {folders.map((folder) => (
                      <option key={folder.id} value={folder.id}>
                        {folder.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Cards List */}
        <section className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
              Danh sách thẻ ({fields.length})
            </h2>
            {errors.cards?.root?.message && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.cards.root.message}
              </p>
            )}
          </div>

          {fields.map((field, index) => {
            const cardErrors = errors.cards?.[index];
            return (
              <div
                key={field.id}
                className="rounded-xl border border-border bg-background p-5 transition-colors focus-within:border-border-strong"
              >
                {/* Card Row Header */}
                <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-gallery text-xs font-semibold text-foreground tabular-nums">
                    {index + 1}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                      aria-label={`Di chuyển thẻ ${index + 1} lên trên`}
                      title="Di chuyển lên"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-gallery hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUp className="size-4" />
                    </button>

                    <button
                      type="button"
                      disabled={index === fields.length - 1}
                      onClick={() => move(index, index + 1)}
                      aria-label={`Di chuyển thẻ ${index + 1} xuống dưới`}
                      title="Di chuyển xuống"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-gallery hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowDown className="size-4" />
                    </button>

                    <button
                      type="button"
                      disabled={fields.length <= 2}
                      onClick={() => remove(index)}
                      aria-label={`Xóa thẻ ${index + 1}`}
                      title={
                        fields.length <= 2
                          ? 'Bộ thẻ cần tối thiểu 2 thẻ'
                          : 'Xóa thẻ này'
                      }
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                {/* Card Inputs: 2-column grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {/* Cột trái: Thuật ngữ + IPA */}
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor={`card-term-${index}`}
                        className="mb-1 block text-xs font-medium text-foreground-soft"
                      >
                        Thuật ngữ <span className="text-destructive">*</span>
                      </label>
                      <input
                        id={`card-term-${index}`}
                        type="text"
                        placeholder="VD: ubiquitous"
                        aria-invalid={Boolean(cardErrors?.term)}
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                        {...register(`cards.${index}.term`)}
                      />
                      {cardErrors?.term && (
                        <p
                          role="alert"
                          className="mt-1 text-xs text-destructive"
                        >
                          {cardErrors.term.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`card-ipa-${index}`}
                        className="mb-1 block text-xs font-medium text-foreground-soft"
                      >
                        Phiên âm IPA
                      </label>
                      <input
                        id={`card-ipa-${index}`}
                        type="text"
                        placeholder="VD: /juːˈbɪk.wɪ.təs/"
                        className="h-9 w-full rounded-lg border border-input bg-canvas px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-2 focus:ring-ring/15 focus:outline-none"
                        {...register(`cards.${index}.ipa`)}
                      />
                    </div>
                  </div>

                  {/* Cột phải: Định nghĩa + Câu ví dụ */}
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor={`card-definition-${index}`}
                        className="mb-1 block text-xs font-medium text-foreground-soft"
                      >
                        Định nghĩa <span className="text-destructive">*</span>
                      </label>
                      <input
                        id={`card-definition-${index}`}
                        type="text"
                        placeholder="VD: Có mặt ở khắp mọi nơi"
                        aria-invalid={Boolean(cardErrors?.definition)}
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/15 focus:outline-none"
                        {...register(`cards.${index}.definition`)}
                      />
                      {cardErrors?.definition && (
                        <p
                          role="alert"
                          className="mt-1 text-xs text-destructive"
                        >
                          {cardErrors.definition.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`card-example-${index}`}
                        className="mb-1 block text-xs font-medium text-foreground-soft"
                      >
                        Câu ví dụ
                      </label>
                      <input
                        id={`card-example-${index}`}
                        type="text"
                        placeholder="VD: Smartphones have become ubiquitous in modern life."
                        className="h-9 w-full rounded-lg border border-input bg-canvas px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-2 focus:ring-ring/15 focus:outline-none"
                        {...register(`cards.${index}.exampleSentence`)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add Card Button */}
          <button
            type="button"
            disabled={fields.length >= 200}
            onClick={() => append(createEmptyCard())}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-background py-4 text-sm font-medium text-foreground-soft transition-colors hover:border-foreground hover:bg-gallery/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-4" strokeWidth={1.8} />
            Thêm thẻ mới
          </button>
        </section>

        {/* Bottom Sticky-like Action Bar */}
        <div className="mt-8 flex items-center justify-end gap-3 border-t border-border pt-6">
          <Link
            to={isEditMode && id ? `/sets/${id}` : '/library'}
            className="rounded-full border border-border bg-background px-5 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-gallery"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-[13px] font-medium text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
          >
            {isSaving && <Loader2 className="size-3.5 animate-spin" />}
            {isEditMode ? 'Lưu thay đổi' : 'Lưu bộ thẻ'}
          </button>
        </div>
      </form>

      <BulkImportDialog
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onImport={handleBulkImport}
      />
    </div>
  );
}
