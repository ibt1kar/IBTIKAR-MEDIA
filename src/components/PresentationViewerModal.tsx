import React, { useEffect, useRef, useState } from 'react';
import { PortfolioItem } from '../types';
import { useModalEffects } from '../hooks/useModalEffects';
import { 
  X, 
  Sparkles, 
  ArrowUp, 
  ArrowRight,
  Layers, 
  FolderOpen, 
  CheckCircle, 
  MessageCircle,
  Maximize2,
  Minimize2,
  ChevronDown
} from 'lucide-react';
import { AGENCY_SOCIALS } from '../data/mockData';

interface PresentationViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOrderModal: () => void;
  project: PortfolioItem;
}

export const PresentationViewerModal: React.FC<PresentationViewerModalProps> = ({
  isOpen,
  onClose,
  onOpenOrderModal,
  project,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(1);
  const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});

  const slides = project.images && project.images.length > 0 ? project.images : [project.image];
  const isInfographic = project.category === 'إنفوجرافيك' || project.category === 'تصاميم إنفوجرافيك' || project.title.includes('إنفوجرافيك') || project.title.includes('انفوجرافيك') || project.tags?.includes('إنفوجرافيك') || project.id === 'p-infographics-deck';
  const isSocialMedia = project.category === 'تصاميم سوشال ميديا';
  const isCarousel = project.category === 'تصاميم كاروسيل' || project.title.includes('كاروسيل') || project.tags?.includes('تصاميم كاروسيل');
  const isBrandIdentity = project.category === 'هوية بصرية وتصوير' || project.category === 'هوية بصرية';
  const itemTypeSingular = isInfographic ? 'تصميم إنفوجرافيك' : isCarousel ? 'شريحة كاروسيل' : isSocialMedia ? 'تصميم' : isBrandIdentity ? 'صفحة هوية' : 'شريحة';
  const itemTypePlural = isInfographic ? 'تصاميم إنفوجرافيك' : isCarousel ? 'شرائح كاروسيل' : isSocialMedia ? 'تصاميم' : isBrandIdentity ? 'صفحات هوية' : 'شرائح';

  // Unified modal body scroll lock, mobile bottom bar hiding, and Escape key handling
  useModalEffects(isOpen, onClose);

  // Reset state when project changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setLoadedImages({});
      setCurrentSlideIndex(1);
    }
  }, [isOpen, project.id]);

  // Track scroll position to update current slide counter
  const handleScroll = () => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const slideElements = container.querySelectorAll('[data-slide-index]');
    
    let activeIndex = 1;
    const containerTop = container.scrollTop;
    const containerCenter = containerTop + container.clientHeight / 3;

    slideElements.forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.offsetTop <= containerCenter) {
        const idx = parseInt(htmlEl.getAttribute('data-slide-index') || '1', 10);
        activeIndex = idx;
      }
    });

    setCurrentSlideIndex(activeIndex);
  };

  const scrollToTop = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleImageLoad = (idx: number) => {
    setLoadedImages((prev) => ({ ...prev, [idx]: true }));
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in text-right"
      dir="rtl"
    >
      {/* Container wrapper */}
      <div 
        className={`relative flex flex-col glass-panel glass-modal overflow-hidden transition-all duration-300 ${
          isFullscreen 
            ? '!max-w-none !max-h-none w-full h-full !rounded-none border-none' 
            : 'w-[96vw] max-w-5xl h-[92vh] rounded-3xl shadow-2xl shadow-black/80'
        }`}
      >
        {/* Top Control Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-3 sm:px-6 py-3 bg-[#141144]/95 backdrop-blur-2xl border-b border-[var(--card-border)] shrink-0">
          
          {/* Back Button & Project Title */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Main Back Button */}
            <button
              onClick={onClose}
              className="min-h-[44px] px-3 sm:px-4 py-2 rounded-xl bg-white/10 hover:bg-[var(--accent-coral)] text-white text-xs font-bold border border-[var(--card-border)] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm hover:scale-105"
              title="الرجوع لمعرض الأعمال"
            >
              <ArrowRight className="w-4 h-4" />
              <span>رجوع</span>
            </button>

            <div className="p-2 rounded-xl bg-[var(--accent-coral)]/15 border border-[var(--card-border)] text-[var(--accent-coral)] shrink-0 hidden sm:flex">
              <FolderOpen className="w-4 h-4" />
            </div>
            
            <div className="truncate">
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--accent-coral)]/20 text-[var(--accent-coral)] border border-[var(--card-border)]">
                  {isInfographic
                    ? 'ألبوم تصاميم إنفوجرافيك'
                    : isSocialMedia 
                    ? 'ألبوم تصاميم سوشال ميديا' 
                    : isBrandIdentity 
                    ? 'ملف هوية بصرية ودليل متكامل' 
                    : 'مجلد عرض تقديمي'}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-medium hidden md:inline-block">
                  {slides.length} {itemTypeSingular} عالي الدقة
                </span>
              </div>
              <h2 className="text-xs sm:text-base font-black text-white truncate mt-0.5">
                {project.title}
              </h2>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Slide tracker badge */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-[var(--card-border)] text-xs font-semibold text-gray-300">
              <Layers className="w-3.5 h-3.5 text-[var(--accent-coral)]" />
              <span>{isInfographic ? 'التصميم' : isSocialMedia ? 'التصميم' : isBrandIdentity ? 'الصفحة' : 'الشريحة'} {currentSlideIndex} من {slides.length}</span>
            </div>

            {/* Order CTA Button */}
            <button
              onClick={() => {
                onClose();
                onOpenOrderModal();
              }}
              className="px-2.5 sm:px-4 py-2 rounded-xl bg-[var(--accent-coral)] hover:bg-[#f15e52] text-white text-[11px] sm:text-xs font-bold shadow-md hover:shadow-[var(--accent-coral)]/40 hover:scale-105 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isInfographic
                  ? 'اطلب تصاميم إنفوجرافيك'
                  : isSocialMedia 
                  ? 'اطلب تصاميمك المخصصة' 
                  : isBrandIdentity 
                  ? 'اطلب هويتك البصرية المتكاملة' 
                  : 'اطلب عرضك التقديمي'}
              </span>
              <span className="sm:hidden">
                {isInfographic
                  ? 'طلب إنفوجرافيك'
                  : isSocialMedia 
                  ? 'طلب تصاميم' 
                  : isBrandIdentity 
                  ? 'طلب هوية' 
                  : 'طلب عرض'}
              </span>
            </button>

            {/* Fullscreen Toggle Button */}
            <button
              onClick={toggleFullscreen}
              title={isFullscreen ? "تصغير النافذة" : "ملء الشاشة"}
              aria-label={isFullscreen ? "تصغير النافذة" : "ملء الشاشة"}
              className="min-w-[44px] min-h-[44px] p-2 rounded-xl ib-chip hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer hidden sm:flex items-center justify-center"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close / Return Button */}
            <button
              onClick={onClose}
              title="إغلاق والرجوع"
              aria-label="إغلاق"
              className="min-w-[44px] min-h-[44px] p-2 rounded-xl bg-white/10 hover:bg-red-500/20 text-gray-300 hover:text-red-400 border border-[var(--card-border)] transition-colors cursor-pointer flex items-center justify-center"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

        </header>

        {/* Scroll Instruction Ribbon */}
        <div className="bg-[#141144]/90 border-b border-[var(--card-border)] px-4 py-2 flex items-center justify-between text-[11px] sm:text-xs text-[var(--text-muted)] shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>تصفح {isInfographic ? 'ألبوم تصاميم الإنفوجرافيك والبيانات' : isSocialMedia ? 'معرض التصاميم' : isBrandIdentity ? 'ملف الهوية البصرية' : 'العرض التقديمي'} بالتمرير الرأسي المستمر من الأعلى إلى الأسفل</span>
          </div>
          <div className="flex items-center gap-1 text-[var(--accent-coral)] font-bold">
            <span>مرر لأسفل</span>
            <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
          </div>
        </div>

        {/* Main Presentation Scroll Stage */}
        <div 
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 space-y-4 sm:space-y-6 scroll-smooth bg-[#141144]/95"
        >
          {slides.map((slideUrl, idx) => {
            const slideNumber = idx + 1;
            const isLoaded = loadedImages[idx];

            return (
              <div
                key={idx}
                data-slide-index={slideNumber}
                className="relative mx-auto max-w-4xl rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-black/40 shadow-2xl shadow-black/50 group"
              >
                {/* Slide Number Tag */}
                <div className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-white font-mono text-xs font-bold flex items-center gap-1.5 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-coral)]"></span>
                  <span>{isInfographic ? 'تصميم إنفوجرافيك' : isCarousel ? 'شريحة كاروسيل' : isSocialMedia ? 'تصميم' : isBrandIdentity ? 'صفحة هوية' : 'الشريحة'} {slideNumber} / {slides.length}</span>
                </div>

                {/* Loading skeleton placeholder */}
                {!isLoaded && (
                  <div className="w-full aspect-[16/10] bg-white/5 animate-pulse flex items-center justify-center">
                    <div className="text-center space-y-2 text-gray-400 text-xs">
                      <div className="w-8 h-8 rounded-full border-2 border-[var(--accent-coral)] border-t-transparent animate-spin mx-auto"></div>
                      <span>جاري تحميل {isInfographic ? 'تصميم الإنفوجرافيك' : isCarousel ? 'شريحة الكاروسيل' : isSocialMedia ? 'التصميم' : isBrandIdentity ? 'صفحة الهوية' : 'الشريحة'} {slideNumber}...</span>
                    </div>
                  </div>
                )}

                {/* Presentation Image */}
                <img
                  src={slideUrl}
                  alt={`${project.title} ${slideNumber} - وكالة ابتكار`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onLoad={() => handleImageLoad(idx)}
                  className={`w-full h-auto object-contain block transition-opacity duration-300 ${
                    isLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'
                  }`}
                  onError={(e) => {
                    handleImageLoad(idx);
                    const img = e.currentTarget as HTMLImageElement;
                    if (img.dataset.retried) return;
                    img.dataset.retried = '1';
                    img.src = encodeURI(slideUrl);
                  }}
                />
              </div>
            );
          })}

          {/* End of Presentation Deck Showcase Card */}
          <div className="mx-auto max-w-4xl ib-glass p-6 sm:p-10 rounded-3xl text-center space-y-6 my-10 shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-[var(--accent-coral)] flex items-center justify-center text-white shadow-xl shadow-[var(--accent-coral)]/40">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <span className="text-xs font-bold text-[var(--accent-coral)] uppercase tracking-wider">
                نهاية {
                  isInfographic
                    ? 'ألبوم تصاميم الإنفوجرافيك'
                    : isCarousel 
                    ? 'سلسلة تصاميم الكاروسيل التفاعلية' 
                    : isSocialMedia 
                    ? 'معرض تصاميم السوشال ميديا' 
                    : isBrandIdentity 
                    ? 'صفحات ملف الهوية البصرية' 
                    : 'شرائح العرض التقديمي'
                }
              </span>
              <h3 className="text-xl sm:text-3xl font-black text-white leading-tight">
                {isInfographic
                  ? 'هل ترغب بتصاميم إنفوجرافيك وبيانات مرئية تبسط رسالتك وتزيد تفاعل جمهورك؟'
                  : isCarousel
                  ? 'هل ترغب بتصاميم كاروسيل تفاعلية تضاعف تفاعل وحفظ منشوراتك؟'
                  : isSocialMedia 
                  ? 'هل ترغب بتصاميم سوشال ميديا مبتكرة تضاعف تفاعلك ومبيعاتك؟'
                  : isBrandIdentity
                  ? 'هل ترغب ببناء هوية بصرية استثنائية تميز مشروعك في السوق؟'
                  : 'هل ترغب بتصميم عرض تقديمي يبهر عملاءك ومستثمريك؟'
                }
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                {isInfographic
                  ? 'في وكالة ابتكار، نبتكر ونصمم تصاميم إنفوجرافيك ورسوم بيانية إبداعية متناسقة تبسط المفاهيم والأرقام المعقدة بأسلوب بصري ساحر واحترافي يرفع نسبة الحفظ والتداول.'
                  : isCarousel
                  ? 'في وكالة ابتكار، نصمم منشورات كاروسيل متسلسلة وجذابة بصرياً لمنصات (LinkedIn و Instagram) تعزز السرد القصصي التعليمي والتسويقي وتزيد معدل الحفظ والمشاركة.'
                  : isSocialMedia
                  ? 'في وكالة ابتكار، نبتكر ونصمم بوستات، بنرات إعلانية، ستوريات، وهوية رقمية متناسقة للمنصات (إنستغرام، سناب شات، إكس، تيك توك) لتحقيق أعلى تفاعل وجذب لعلامتك التجارية.'
                  : isBrandIdentity
                  ? 'في وكالة ابتكار، نبتكر هويات بصرية متكاملة وشعارات فريدة، أدلة استخدام، ومطبوعات وتطبيقات واقعية تمنح علامتك التجارية حضوراً فخماً ومستداماً.'
                  : 'في وكالة ابتكار، نقوم بإعداد وصياغة وتصميم بروفايلات الشركات والعروض التقديمية (Pitch Decks & Presentations) بأعلى مواصفات السرد البصري والإقناع.'
                }
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenOrderModal();
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[var(--accent-coral)] hover:bg-[#f15e52] text-white font-bold text-sm shadow-xl shadow-[var(--accent-coral)]/35 hover:scale-105 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isInfographic
                    ? 'اطلب باقة تصاميم الإنفوجرافيك'
                    : isSocialMedia 
                    ? 'اطلب باقة تصاميم السوشال ميديا' 
                    : isBrandIdentity 
                    ? 'اطلب باقة الهوية البصرية المتكاملة' 
                    : 'اطلب عرضك التقديمي الخاص'}
                </span>
              </button>

              <a
                href={`${AGENCY_SOCIALS.whatsapp}${encodeURIComponent(
                  isInfographic
                    ? `مرحباً وكالة ابتكار، اطلعت على ألبوم تصاميم الإنفوجرافيك (${project.title}) في معرض الأعمال وأرغب في طلب تصاميم إنفوجرافيك مخصصة لمشروعي.`
                    : isSocialMedia
                    ? 'مرحباً وكالة ابتكار، اطلعت على نماذج تصاميم السوشال ميديا في معرض الأعمال وأرغب في طلب تصاميم مخصصة لعلامتي التجارية.'
                    : isBrandIdentity
                    ? `مرحباً وكالة ابتكار، اطلعت على ملف الهوية البصرية (${project.title}) في معرض الأعمال وأرغب في طلب تصميم هوية بصرية متكاملة لمشروعي.`
                    : 'مرحباً وكالة ابتكار، اطلعت على نموذج العرض التقديمي في معرض الأعمال وأرغب في طلب تصميم عرض تقديمي مخصص.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تواصل واتساب للاستفسار</span>
              </a>

              {/* Back to Portfolio CTA */}
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-[var(--card-border)] transition-all cursor-pointer hover:scale-105"
              >
                <ArrowRight className="w-4 h-4" />
                <span>الرجوع لمعرض الأعمال</span>
              </button>

              <button
                onClick={scrollToTop}
                className="w-full sm:w-auto px-5 py-3.5 rounded-2xl glass-panel text-gray-300 hover:text-white hover:bg-white/10 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-[var(--card-border)]"
              >
                <ArrowUp className="w-4 h-4" />
                <span>العودة للأعلى</span>
              </button>
            </div>
          </div>
        </div>

        {/* Floating Bottom Quick Navigator Bar */}
        <footer className="px-4 py-2 bg-[#141144]/95 backdrop-blur-2xl border-t border-[var(--card-border)] flex items-center justify-between text-xs text-gray-300 shrink-0">
          <div className="flex items-center gap-2">
            {/* Back Button in Footer */}
            <button
              onClick={onClose}
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[var(--accent-coral)] text-white flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer border border-[var(--card-border)]"
              title="الرجوع لمعرض الأعمال"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>رجوع</span>
            </button>

            <span className="text-gray-400 hidden sm:inline">|</span>
            <span className="font-bold text-white hidden sm:inline">
              {isInfographic ? 'ألبوم الإنفوجرافيك:' : isSocialMedia ? 'معرض التصاميم:' : isBrandIdentity ? 'ملف الهوية البصرية:' : 'العرض التقديمي:'}
            </span>
            <span className="text-[var(--accent-coral)] font-bold">{slides.length} {itemTypePlural}</span>
            <span className="text-gray-400 hidden md:inline">|</span>
            <span className="text-gray-400 hidden md:inline">مرر بحرية بين كافة الصفحات</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={scrollToTop}
              className="min-w-[44px] min-h-[44px] p-2 sm:px-3 sm:py-1 rounded-lg ib-chip hover:bg-white/10 text-gray-300 hover:text-white flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="العودة لأول شريحة"
              aria-label="العودة لأول شريحة"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px] font-semibold">للأعلى</span>
            </button>
          </div>
        </footer>

      </div>
    </div>
  );
};
