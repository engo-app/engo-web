import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export function HeroSection() {
  return (
    <section className="px-4 pt-16 pb-14 sm:px-6 sm:pt-28 sm:pb-20">
      <div className="mx-auto max-w-[768px] text-center">
        <h1 className="font-heading text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] text-foreground sm:text-[52px]">
          Học tiếng Anh,
          <span className="block text-muted-foreground">
            tối giản và nhớ lâu<span className="text-brand">.</span>
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-[576px] text-[14px] leading-[1.6] text-muted-foreground sm:text-[15px]">
          Bộ thẻ từ vựng, sơ đồ ngữ pháp và bộ đề do bạn hoặc AI tạo — trong một
          không gian gọn gàng, không gây xao nhãng.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/register"
            className={buttonVariants({ variant: 'brand', size: 'lg' })}
          >
            Bắt đầu miễn phí
            <ArrowRight className="size-3.5" strokeWidth={1.7} />
          </Link>
          <a
            href="#demo"
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            Khám phá bộ thẻ
          </a>
        </div>
      </div>
    </section>
  );
}
