import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useCreateQuizMutation,
  useGetQuizByIdQuery,
  useUpdateQuizMutation,
} from '@/features/library/quizzesApi';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { QuizQuestionCard } from './components/QuizQuestionCard';
import {
  createEmptyMcqQuestion,
  DEFAULT_CREATE_QUIZ_VALUES,
  fromQuizDetailToFormValues,
  quizEditorSchema,
  toCreateQuizPayload,
  type QuizEditorFormValues,
} from './schemas/quizEditorSchema';

interface QuizEditorPageProps {
  mode: 'create' | 'edit';
}

function QuizEditorSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-10">
      <div className="mb-6 space-y-3">
        <div className="h-4 w-24 animate-pulse rounded bg-gallery" />
        <div className="flex items-center justify-between gap-4">
          <div className="h-9 w-56 animate-pulse rounded bg-gallery" />
          <div className="h-10 w-36 animate-pulse rounded-full bg-gallery" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <div className="h-48 animate-pulse rounded-xl border border-border bg-background" />
          <div className="h-72 animate-pulse rounded-xl border border-border bg-background" />
        </div>
        <div className="h-80 animate-pulse rounded-xl border border-border bg-background" />
      </div>
    </div>
  );
}

export function QuizEditorPage({ mode }: QuizEditorPageProps) {
  const isEditMode = mode === 'edit';
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: quizDetail,
    isLoading: isLoadingQuiz,
    isError: isQuizError,
    error: quizError,
    refetch,
  } = useGetQuizByIdQuery(id ?? '', {
    skip: !isEditMode || !id,
  });

  const [createQuiz, { isLoading: isCreating }] = useCreateQuizMutation();
  const [updateQuiz, { isLoading: isUpdating }] = useUpdateQuizMutation();
  const isSaving = isCreating || isUpdating;

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    formState: { errors, isDirty },
  } = useForm<QuizEditorFormValues>({
    resolver: zodResolver(quizEditorSchema),
    defaultValues: DEFAULT_CREATE_QUIZ_VALUES,
  });

  // Đổ dữ liệu thật vào form khi tải xong bộ đề ở chế độ sửa
  useEffect(() => {
    if (!isEditMode) {
      reset(DEFAULT_CREATE_QUIZ_VALUES);
      return;
    }
    if (quizDetail) {
      reset(fromQuizDetailToFormValues(quizDetail));
    }
  }, [isEditMode, quizDetail, reset]);

  const { fields, append, remove, swap, insert } = useFieldArray({
    control,
    name: 'questions',
  });

  const shuffleQuestions = watch('shuffleQuestions');
  const shuffleOptions = watch('shuffleOptions');
  const showExplanationImmediately = watch('showExplanationImmediately');

  const handleAddQuestion = () => {
    if (fields.length >= 100) {
      toast.error('Mỗi bộ đề tối đa 100 câu hỏi.');
      return;
    }
    append(createEmptyMcqQuestion());
  };

  const handleDuplicateQuestion = (index: number) => {
    if (fields.length >= 100) {
      toast.error('Mỗi bộ đề tối đa 100 câu hỏi.');
      return;
    }
    const source = getValues(`questions.${index}`);
    insert(index + 1, {
      ...source,
      options: source.options.map((opt) => ({ ...opt })),
    });
  };

  const onSubmit = async (values: QuizEditorFormValues) => {
    const payload = toCreateQuizPayload(values);

    try {
      if (isEditMode && id) {
        await updateQuiz({ id, ...payload }).unwrap();
        toast.success('Đã cập nhật bộ đề trắc nghiệm!');
        navigate('/library');
        return;
      }

      const created = await createQuiz(payload).unwrap();
      toast.success(`Đã tạo bộ đề "${created.title}" thành công!`);
      navigate('/library');
    } catch (err) {
      toast.error(
        getApiErrorMessage(
          err,
          isEditMode
            ? 'Không thể cập nhật bộ đề. Vui lòng thử lại.'
            : 'Không thể tạo bộ đề mới. Vui lòng thử lại.',
        ),
      );
    }
  };

  const onInvalid = () => {
    toast.error('Vui lòng kiểm tra lại các trường còn thiếu hoặc chưa hợp lệ.');
  };

  if (isEditMode && isLoadingQuiz) {
    return <QuizEditorSkeleton />;
  }

  if (isEditMode && (isQuizError || !quizDetail)) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="w-full rounded-2xl border border-border bg-background p-8">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-destructive/30 bg-destructive/5 text-destructive">
            <AlertCircle className="size-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
            Không thể tải bộ đề
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {getApiErrorMessage(
              quizError,
              'Bộ đề này có thể đã bị xóa hoặc bạn không có quyền truy cập.',
            )}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              to="/library"
              className={cn(
                buttonVariants({ variant: 'default' }),
                'h-10 w-full rounded-full px-5',
              )}
            >
              Quay lại Thư viện
            </Link>
            <button
              type="button"
              onClick={() => {
                void refetch();
              }}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-canvas"
            >
              <RotateCcw className="size-4" strokeWidth={1.8} />
              <span>Thử lại</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isEditMode && quizDetail && !quizDetail.isOwner) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="w-full rounded-2xl border border-border bg-background p-8">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-destructive/30 bg-destructive/5 text-destructive">
            <AlertCircle className="size-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
            Bạn không có quyền chỉnh sửa
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Chỉ chủ sở hữu mới có thể chỉnh sửa nội dung bộ đề này.
          </p>
          <Link
            to="/library"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'mt-6 h-10 w-full rounded-full px-5',
            )}
          >
            Quay lại Thư viện
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-10">
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
        {/* Header bám sát Figma Frame 14 */}
        <div className="mb-6">
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.8} />
            <span>Thư viện</span>
          </Link>

          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[32px] sm:leading-[38px]">
                {isEditMode ? 'Chỉnh sửa bộ đề' : 'Tạo bộ đề mới'}
              </h1>
              <span className="text-xs text-muted-foreground">
                {isDirty ? 'Chưa lưu thay đổi' : 'Đã đồng bộ'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/ai/generate"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-[13px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-border-strong hover:bg-canvas"
              >
                <Sparkles className="size-4" strokeWidth={1.75} />
                <span>Sinh câu hỏi bằng AI</span>
              </Link>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving && <Loader2 className="size-4 animate-spin" />}
                <span>
                  {isSaving
                    ? 'Đang lưu...'
                    : isEditMode
                      ? 'Lưu thay đổi'
                      : 'Lưu bộ đề'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Layout 2 cột: Cột trái soạn câu hỏi + Cột phải Cài đặt bộ đề */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Cột trái */}
          <div className="space-y-5">
            {/* Thẻ thông tin chung của bộ đề */}
            <section className="space-y-4 rounded-xl border border-border bg-background p-5 sm:p-6">
              <div>
                <label
                  htmlFor="quiz-title"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Tiêu đề bộ đề
                </label>
                <Input
                  id="quiz-title"
                  type="text"
                  placeholder="vd: Kiểm tra nhanh Thì hiện tại hoàn thành & Quá khứ đơn"
                  aria-invalid={Boolean(errors.title)}
                  className="h-11 rounded-lg px-3.5 text-sm"
                  {...register('title')}
                />
                {errors.title?.message && (
                  <p className="mt-1.5 text-xs text-destructive">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quiz-description"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Mô tả ngắn
                </label>
                <textarea
                  id="quiz-description"
                  rows={3}
                  placeholder="Nhập mô tả mục tiêu hoặc phạm vi ngữ pháp của bộ đề..."
                  className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-none"
                  {...register('description')}
                />
                {errors.description?.message && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </section>

            {/* Danh sách câu hỏi */}
            {fields.map((field, index) => (
              <QuizQuestionCard
                key={field.id}
                index={index}
                totalQuestions={fields.length}
                register={register}
                watch={watch}
                setValue={setValue}
                errors={errors.questions?.[index]}
                onMoveUp={() => {
                  if (index > 0) swap(index, index - 1);
                }}
                onMoveDown={() => {
                  if (index < fields.length - 1) swap(index, index + 1);
                }}
                onDuplicate={() => handleDuplicateQuestion(index)}
                onRemove={() => {
                  if (fields.length > 1) remove(index);
                }}
              />
            ))}

            {typeof errors.questions?.message === 'string' && (
              <p className="text-xs text-destructive">
                {errors.questions.message}
              </p>
            )}

            {/* Nút thêm câu hỏi mới viền nét đứt */}
            <button
              type="button"
              onClick={handleAddQuestion}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-background py-3.5 text-sm font-medium text-foreground-soft transition-colors hover:border-foreground hover:bg-canvas hover:text-foreground"
            >
              <Plus className="size-4" strokeWidth={1.8} />
              <span>Thêm câu hỏi mới</span>
            </button>
          </div>

          {/* Cột phải sticky: Cài đặt bộ đề */}
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <section className="rounded-xl border border-border bg-background p-6">
              <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
                Cài đặt bộ đề
              </h2>

              <div className="mt-5 divide-y divide-border">
                {/* Thời gian làm bài */}
                <div className="pb-4">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="quiz-time-limit"
                      className="text-[13px] font-medium text-foreground"
                    >
                      Thời gian làm bài
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="quiz-time-limit"
                        type="number"
                        min={1}
                        max={180}
                        placeholder="—"
                        className="h-8 w-16 rounded-lg border border-border bg-background px-2.5 text-center text-sm font-medium text-foreground tabular-nums focus:border-border-strong focus:outline-none"
                        {...register('timeLimitMinutes')}
                      />
                      <span className="text-xs text-muted-foreground">
                        phút
                      </span>
                    </div>
                  </div>
                  {errors.timeLimitMinutes?.message && (
                    <p className="mt-1.5 text-xs text-destructive">
                      {errors.timeLimitMinutes.message}
                    </p>
                  )}
                </div>

                {/* Trộn thứ tự câu hỏi */}
                <div className="flex items-center justify-between gap-3 py-4">
                  <span className="text-[13px] font-medium text-foreground">
                    Trộn thứ tự câu hỏi
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={shuffleQuestions}
                    onClick={() =>
                      setValue('shuffleQuestions', !shuffleQuestions, {
                        shouldDirty: true,
                      })
                    }
                    className={cn(
                      'relative h-6 w-10 shrink-0 cursor-pointer rounded-full transition-colors',
                      shuffleQuestions ? 'bg-primary' : 'bg-border-strong',
                    )}
                  >
                    <span
                      className={cn(
                        'block size-4 translate-x-1 rounded-full bg-background transition-transform',
                        shuffleQuestions && 'translate-x-5',
                      )}
                    />
                  </button>
                </div>

                {/* Trộn thứ tự đáp án */}
                <div className="flex items-center justify-between gap-3 py-4">
                  <span className="text-[13px] font-medium text-foreground">
                    Trộn thứ tự đáp án
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={shuffleOptions}
                    onClick={() =>
                      setValue('shuffleOptions', !shuffleOptions, {
                        shouldDirty: true,
                      })
                    }
                    className={cn(
                      'relative h-6 w-10 shrink-0 cursor-pointer rounded-full transition-colors',
                      shuffleOptions ? 'bg-primary' : 'bg-border-strong',
                    )}
                  >
                    <span
                      className={cn(
                        'block size-4 translate-x-1 rounded-full bg-background transition-transform',
                        shuffleOptions && 'translate-x-5',
                      )}
                    />
                  </button>
                </div>

                {/* Hiện giải thích ngay sau mỗi câu */}
                <div className="flex items-center justify-between gap-3 py-4">
                  <span className="text-[13px] font-medium text-foreground">
                    Hiện giải thích ngay sau mỗi câu
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showExplanationImmediately}
                    onClick={() =>
                      setValue(
                        'showExplanationImmediately',
                        !showExplanationImmediately,
                        { shouldDirty: true },
                      )
                    }
                    className={cn(
                      'relative h-6 w-10 shrink-0 cursor-pointer rounded-full transition-colors',
                      showExplanationImmediately
                        ? 'bg-primary'
                        : 'bg-border-strong',
                    )}
                  >
                    <span
                      className={cn(
                        'block size-4 translate-x-1 rounded-full bg-background transition-transform',
                        showExplanationImmediately && 'translate-x-5',
                      )}
                    />
                  </button>
                </div>

                {/* Quyền xem */}
                <div className="flex items-center justify-between gap-3 pt-4">
                  <label
                    htmlFor="quiz-visibility"
                    className="text-[13px] font-medium text-foreground"
                  >
                    Quyền xem
                  </label>
                  <select
                    id="quiz-visibility"
                    className="h-8 cursor-pointer rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-border-strong focus:outline-none"
                    {...register('visibility')}
                  >
                    <option value="PRIVATE">Riêng tư</option>
                    <option value="PUBLIC">Công khai</option>
                  </select>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}
