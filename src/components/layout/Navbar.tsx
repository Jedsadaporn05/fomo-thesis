"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import {
  Menu,
  Music,
  Music2,
  Speaker,
  VolumeX,
  X,
  XIcon,
  Eye,
  Maximize,
  Minimize,
  LogOut,
  Settings,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAudioStore } from "@/src/store/useAudioStore";
import { useShallow } from "zustand/react/shallow";
import { useStoryStore } from "@/src/store/useStoryStore";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Slider } from "@/src/components/ui/slider";
import Image from "next/image";
import navLogo from "@/public/logo/LogoGracie.png";
import { useClickSound } from "@/src/hooks/useClickSound";

const menuItems = [
  { id: "Enter the story", title: "เข้าสู่เรื่องราว", href: "Hero" },
  { id: "What is FOMO", title: "FOMO คืออะไร", href: "Knowledge-1" },
  {
    id: "How does FOMO affect your life",
    title: "FOMO ส่งผลอะไรต่อชีวิต",
    href: "Knowledge-2",
  },
  {
    id: "How to deal with FOMO",
    title: "วิธีจัดการกับ FOMO",
    href: "Knowledge-3",
  },
  { id: "Members", title: "ผู้จัดทำ", href: "Members" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [activeSection, setActiveSection] = useState<string>("Hero");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExitStory, setIsExitStory] = useState(false);
  const [isManualShow, setIsManualShow] = useState(false);

  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState(false);
  const [isHoveringNavbar, setIsHoveringNavbar] = useState(false);

  const playClickSound = useClickSound();

  const isStoryStarted = useStoryStore((state) => state.isStoryStarted);
  const setPaused = useStoryStore((state) => state.setPaused);

  const pathname = usePathname();
  const router = useRouter();
  const isStoryPage = pathname === "/story";

  const isActuallyShowing = isStoryPage
    ? isStoryStarted
      ? isManualShow
      : true
    : showNavbar;

  const {
    bgmVolume,
    sfxVolume,
    setBgmVolume,
    setSfxVolume,
    toggleBgmMute,
    toggleSfxMute,
    bgmEnabled,
    sfxEnabled,
  } = useAudioStore(
    useShallow((state) => ({
      bgmVolume: state.bgmVolume,
      sfxVolume: state.sfxVolume,
      setBgmVolume: state.setBgmVolume,
      setSfxVolume: state.setSfxVolume,
      toggleBgmMute: state.toggleBgmMute,
      toggleSfxMute: state.toggleSfxMute,
      bgmEnabled: state.bgmEnabled,
      sfxEnabled: state.sfxEnabled,
    })),
  );

  const handleExitDialogOpenChange = (open: boolean) => {
    setIsExitStory(open);
    setPaused(open);
  };

  // Auto Hide Navbar Logic for Story Page
  const inactivityTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimeoutRef.current)
      clearTimeout(inactivityTimeoutRef.current);

    if (
      isManualShow &&
      !open &&
      !isExitStory &&
      !isAudioSettingsOpen &&
      !isHoveringNavbar
    ) {
      inactivityTimeoutRef.current = setTimeout(() => {
        setIsManualShow(false);
      }, 3000);
    }
  }, [isManualShow, open, isExitStory, isAudioSettingsOpen, isHoveringNavbar]);

  useEffect(() => {
    if (isStoryPage && isStoryStarted && isManualShow) {
      const events = ["mousemove", "mousedown", "touchstart", "keydown"];

      events.forEach((e) => window.addEventListener(e, resetInactivityTimer));
      resetInactivityTimer();

      return () => {
        events.forEach((e) =>
          window.removeEventListener(e, resetInactivityTimer),
        );
        if (inactivityTimeoutRef.current)
          clearTimeout(inactivityTimeoutRef.current);
      };
    }
  }, [isStoryPage, isStoryStarted, isManualShow, resetInactivityTimer]);

  useEffect(() => {
    if (!isHoveringNavbar && isManualShow) {
      resetInactivityTimer();
    } else {
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
    }
  }, [isHoveringNavbar, isManualShow, resetInactivityTimer]);

  // Full Screen Logic
  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (e) {
      console.error("Error toggling fullscreen mode:", e);
    }
  }, []);

  useEffect(() => {
    const checkFullscreenState = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    checkFullscreenState();

    document.addEventListener("fullscreenchange", checkFullscreenState);

    return () => {
      document.removeEventListener("fullscreenchange", checkFullscreenState);
    };
  }, []);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  // Scroll to Section Helper
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) element.scrollIntoView({ behavior: "smooth" });
  };

  // Hide Navbar on Scroll
  useEffect(() => {
    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          if (currentScrollY < 10) {
            setShowNavbar(true);
          } else if (currentScrollY < lastScrollY.current) {
            setShowNavbar(true);
          } else if (
            currentScrollY > lastScrollY.current &&
            currentScrollY > 80
          ) {
            setShowNavbar(false);
            setOpen(false);
          }
          lastScrollY.current = currentScrollY;
          ticking.current = false;
        });
        ticking.current = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Section Observer
  useEffect(() => {
    if (isStoryPage) return;

    const observerOptions = {
      root: null,
      rootMargin: "-40% 0px -40% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    const observedElements = new Set<string>();

    const attachObservers = () => {
      menuItems.forEach((item) => {
        if (!observedElements.has(item.href)) {
          const el = document.getElementById(item.href);
          if (el) {
            observer.observe(el);
            observedElements.add(item.href);
          }
        }
      });
    };

    attachObservers();

    const mutationObserver = new MutationObserver(() => {
      attachObservers();
      if (observedElements.size === menuItems.length) {
        mutationObserver.disconnect();
      }
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [isStoryPage, pathname]);

  const onConfirmExit = () => {
    setIsExitStory(false);
    router.push("/");
  };

  const onCancelExit = () => {
    setIsExitStory(false);
    setPaused(false);
  };

  return (
    <>
      <AnimatePresence>
        {isStoryPage && isStoryStarted && !isManualShow && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.8, rotate: -90 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="pointer-events-auto absolute top-0 right-0 px-2 sm:px-3 md:px-4 lg:px-5 xl:px-6 2xl:px-7 w-fit h-20 z-40 cursor-pointer group flex justify-end items-start pt-2 sm:pt-3 md:pt-4 landscape:pt-1 landscape:sm:pt-2 landscape:md:pt-4"
            onClick={() => {
              setIsManualShow(true);
              playClickSound();
            }}
          >
            <div className="cursor-pointer group flex items-center justify-center w-6.25 h-6.25 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-13 2xl:w-12 3xl:w-14 lg:h-13 2xl:h-12 3xl:h-14 landscape:w-6 landscape:sm:w-8 landscape:md:w-10 landscape:lg:w-13 landscape::h-6 landscape:sm:h-8 landscape:md:h-10 landscape:lg:h-13 rounded-full bg-[#0a1635]/90 text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95 border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77]">
              <Settings
                strokeWidth={2}
                className="size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 text-white group-hover:text-[#E51E5A] transition-all duration-300"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header
        initial={false}
        animate={{
          y: isActuallyShowing ? "0%" : "-100%",
          opacity: isActuallyShowing ? 1 : 0,
        }}
        transition={{
          duration: 0.6,
          ease: [0.22, 1, 0.36, 1],
        }}
        onMouseEnter={() => setIsHoveringNavbar(true)}
        onMouseLeave={() => setIsHoveringNavbar(false)}
        className={`pointer-events-none ${isStoryPage ? "absolute" : "fixed"} top-0 left-2 sm:left-3 md:left-4 lg:left-5 xl:left-6 2xl:left-7 right-2 sm:right-3 md:right-4 lg:right-5 xl:right-6 2xl:right-7 z-50 pt-2 sm:pt-3 md:pt-4 landscape:pt-1 landscape:sm:pt-2 landscape:md:pt-4`}
      >
        {!isStoryPage && (
          <div
            className={`absolute top-0 left-1/2 -translate-x-1/2 ${isStoryPage ? "w-full" : "w-screen"} h-20 lg:h-25 lg:bg-linear-to-b from-[#1A060D]/40 to-transparent -z-10`}
            aria-hidden="true"
          />
        )}
        <nav
          className="w-full h-full flex flex-row justify-between items-center"
          aria-label="Main navigation"
        >
          {/* Logo Section */}
          <div className="flex flex-row justify-start">
            {!isStoryPage && (
              <button
                type="button"
                onClick={() => {
                  scrollToSection("Hero");
                  playClickSound();
                }}
                aria-label="กลับไปที่หน้าแรกด้านบนสุด"
                className="pointer-events-auto outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77] rounded-lg transition-all"
              >
                <Image
                  src={navLogo}
                  alt="FOMO The Missing Out Logo"
                  width={400}
                  height={400}
                  draggable="false"
                  priority
                  className="w-20 sm:w-25 md:w-30 lg:w-35 xl:w-40 3xl:w-45 h-auto object-contain cursor-pointer"
                />
              </button>
            )}
          </div>
          {/* Action Buttons */}
          <div className="flex flex-row justify-end gap-1.5 sm:gap-2 md:gap-3 lg:gap-4">
            {/* Full Screen Button */}
            <button
              type="button"
              aria-label={isFullscreen ? "ขยายเต็มหน้าจอ" : "ย่อหน้าจอ"}
              onClick={() => {
                playClickSound();
                toggleFullscreen();
              }}
              className={`pointer-events-auto hidden xl:flex items-center justify-center cursor-pointer group w-6.25 h-6.25 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-13 2xl:w-12 3xl:w-14 lg:h-13 2xl:h-12 3xl:h-14 rounded-full bg-[#0a1635]/90 ${isFullscreen ? "text-[#E51E5A]" : "text-white"} shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95 border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77]`}
            >
              <div className="relative flex items-center justify-center w-full h-full">
                <Maximize
                  strokeWidth={2.25}
                  aria-hidden="true"
                  className={`absolute size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] 
                  ${isFullscreen ? "opacity-0 scale-50 rotate-90" : "opacity-100 scale-100 rotate-0 group-hover:text-white"}`}
                />
                <Minimize
                  strokeWidth={2.5}
                  aria-hidden="true"
                  className={`absolute size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] 
                  ${isFullscreen ? "opacity-100 scale-100 rotate-0 text-[#E51E5A]" : "opacity-0 scale-50 -rotate-90"}`}
                />
              </div>
            </button>
            {/* Audio Settings Dialog */}
            <Dialog
              open={isAudioSettingsOpen}
              onOpenChange={setIsAudioSettingsOpen}
            >
              <DialogTrigger asChild>
                <button
                  type="button"
                  aria-label="ตั้งค่าเสียงประกอบ"
                  onClick={playClickSound}
                  className="pointer-events-auto cursor-pointer group flex items-center justify-center w-6.25 h-6.25 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-13 2xl:w-12 3xl:w-14 lg:h-13 2xl:h-12 3xl:h-14 landscape:w-6 landscape:sm:w-8 landscape:md:w-10 landscape:lg:w-13 landscape::h-6 landscape:sm:h-8 landscape:md:h-10 landscape:lg:h-13 rounded-full bg-[#0a1635]/90 hover:bg-[#0a1635] text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95 border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77]"
                >
                  <div className="relative flex items-center justify-center">
                    <Music2
                      strokeWidth={2.5}
                      aria-hidden="true"
                      className={`size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 transition-all duration-500 ${
                        bgmEnabled
                          ? "text-[#E51E5A] scale-100"
                          : "text-white/70 scale-90"
                      }`}
                    />
                    <span
                      className={`absolute bg-white h-[1.25px] sm:h-[1.5px] md:h-[1.75px] lg:h-0.75 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 transition-all duration-300 ease-out ${
                        !bgmEnabled ? "w-[120%] opacity-100" : "w-0 opacity-0"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </DialogTrigger>
              <DialogContent className="container mx-auto w-[85vw] sm:max-w-md rounded-3xl sm:rounded-4xl bg-[#0a1533]/80 backdrop-blur-sm border-2 border-white/10 text-white p-2 md:p-3 lg:p-4 overflow-hidden outline-none landscape:p-2 landscape:md:p-3 landscape:lg:p-4 landscape:xl:p-6 landscape:max-w-xs landscape:md:max-w-md landscape:rounded-2xl landscape:sm:rounded-3xl landscape:md:rounded-4xl">
                <div className="relative px-3 lg:px-2 xl:px-1 pt-1">
                  <div className="flex flex-row justify-between items-end border-white/10 mb-0 lg:mb-1">
                    <DialogHeader>
                      <DialogTitle className="text-base sm:text-lg md:text-2xl xl:text-[26px] font-black tracking-tight text-white landscape:text-sm landscape:sm:text-base landscape:md:text-xl landscape:xl:text-[26px]">
                        การตั้งค่าเสียง
                      </DialogTitle>
                    </DialogHeader>
                    <DialogClose
                      onClick={playClickSound}
                      className="py-2 transition-all group cursor-pointer"
                    >
                      <XIcon
                        strokeWidth={2.5}
                        className="text-white group-hover:text-[#FF2D77] group-hover:rotate-90 transition-all duration-300 size-4 md:size-5 lg:size-6 landscape:size-5 landscape:md:size-6"
                      />
                    </DialogClose>
                  </div>
                </div>
                <div className="px-3 lg:px-2 xl:px-1 pb-2 space-y-4 lg:space-y-6">
                  {/* BGM */}
                  <div className="relative group">
                    <div
                      className={`p-3 sm:p-4 md:p-5 lg:p-6 rounded-2xl bg-white/3 border border-white/10 transition-all duration-500 ${!bgmEnabled && "opacity-40 grayscale"} landscape:p-2 landscape:sm:p-2.5 landscape:md:p-4 landscape:lg:p-6`}
                    >
                      <div className="flex justify-between items-center mb-0 xl:mb-6">
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound();
                            toggleBgmMute();
                          }}
                          className="w-full flex items-center gap-5 outline-none cursor-pointer"
                        >
                          <div
                            className={`relative p-3 lg:p-4 rounded-lg lg:rounded-2xl landscape:rounded-xl landscape:lg:rounded-2xl transition-all duration-500 ${bgmEnabled ? "bg-[#FF2D77] shadow-[0_0_20px_rgba(255,45,119,0.4)]" : "bg-white/5"}`}
                          >
                            {bgmEnabled ? (
                              <Music className="text-white size-4 md:size-5 lg:size-6 landscape:size-5 landscape:md:size-6" />
                            ) : (
                              <VolumeX className="text-white/40 size-4 md:size-5 lg:size-6 landscape:size-5 landscape:md:size-6" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base md:text-xl font-bold text-white tracking-wide landscape:text-xs landscape:sm:text-sm landscape:md:text-lg landscape:lg:text-xl">
                              เสียงหลัก
                            </h3>
                          </div>
                        </button>
                        <div className="hidden xl:flex flex-col items-end">
                          <span className="text-2xl font-bold text-white">
                            {Math.round(bgmVolume * 100)}
                            <span className="text-base opacity-40 ml-1.25">
                              %
                            </span>
                          </span>
                        </div>
                      </div>
                      <div className="hidden xl:block px-1">
                        <Slider
                          value={[bgmVolume]}
                          max={1}
                          step={0.01}
                          onValueChange={(val) => setBgmVolume(val[0])}
                          className="cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                  {/* SFX */}
                  <div className="relative group">
                    <div
                      className={`p-3 sm:p-4 md:p-5 lg:p-6 rounded-2xl bg-white/3 border border-white/10 transition-all duration-500 ${!sfxEnabled && "opacity-40 grayscale"} landscape:p-2 landscape:sm:p-2.5 landscape:md:p-4 landscape:lg:p-6`}
                    >
                      <div className="flex justify-between items-center mb-0 xl:mb-6">
                        <button
                          type="button"
                          onClick={() => {
                            toggleSfxMute();
                            playClickSound();
                          }}
                          className="w-full flex items-center gap-5 outline-none cursor-pointer"
                        >
                          <div
                            className={`relative p-3 lg:p-4 rounded-lg lg:rounded-2xl landscape:rounded-xl landscape:lg:rounded-2xl transition-all duration-500 ${sfxEnabled ? "bg-[#FF2D77] shadow-[0_0_20px_rgba(255,45,119,0.4)]" : "bg-white/5"}`}
                          >
                            {sfxEnabled ? (
                              <Speaker className="text-white size-4 md:size-5 lg:size-6 landscape:size-5 landscape:md:size-6" />
                            ) : (
                              <VolumeX className="text-white/40 size-4 md:size-5 lg:size-6 landscape:size-5 landscape:md:size-6" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base md:text-xl font-black text-white tracking-wide landscape:text-xs landscape:sm:text-sm landscape:md:text-lg landscape:lg:text-xl">
                              เอฟเฟกต์เสียง
                            </h3>
                          </div>
                        </button>
                        <div className="hidden xl:flex flex-col items-end">
                          <span className="text-2xl font-bold text-white">
                            {Math.round(sfxVolume * 100)}
                            <span className="text-base opacity-40 ml-1.25">
                              %
                            </span>
                          </span>
                        </div>
                      </div>
                      <div className="hidden xl:block px-1">
                        <Slider
                          value={[sfxVolume]}
                          max={1}
                          step={0.01}
                          onValueChange={(val) => setSfxVolume(val[0])}
                          className="cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            {/* Exit Story */}
            {isStoryPage && isStoryStarted && (
              <Dialog
                open={isExitStory}
                onOpenChange={handleExitDialogOpenChange}
              >
                <DialogTrigger asChild>
                  <button
                    type="button"
                    aria-label={"ออกจากเรื่องราว"}
                    onClick={playClickSound}
                    className={`pointer-events-auto cursor-pointer group flex items-center justify-center w-6.25 h-6.25 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-13 2xl:w-12 3xl:w-14 lg:h-13 2xl:h-12 3xl:h-14 landscape:w-6 landscape:sm:w-8 landscape:md:w-10 landscape:lg:w-13 landscape::h-6 landscape:sm:h-8 landscape:md:h-10 landscape:lg:h-13 rounded-full bg-[#0a1635]/90 ${isExitStory ? "text-[#E51E5A]" : "text-white"} shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95 border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77]`}
                  >
                    <div className="relative flex items-center justify-center w-full h-full">
                      <LogOut
                        strokeWidth={2.25}
                        aria-hidden="true"
                        className={`absolute size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] opacity-100 scale-100 rotate-0 group-hover:text-white`}
                      />
                    </div>
                  </button>
                </DialogTrigger>
                <DialogContent className="container mx-auto w-[85vw] sm:max-w-md rounded-3xl sm:rounded-4xl bg-[#0a1533]/80 backdrop-blur-sm border-2 border-white/10 text-white p-2 md:p-3 lg:p-4 overflow-hidden outline-none landscape:p-2 landscape:md:p-3 landscape:lg:p-4 landscape:xl:p-6 landscape:max-w-xs landscape:md:max-w-md landscape:rounded-2xl landscape:sm:rounded-3xl landscape:md:rounded-4xl">
                  <div className="relative px-3 lg:px-2 xl:px-1 pt-1">
                    <div className="flex flex-row justify-between items-end border-white/10">
                      <DialogHeader>
                        <DialogTitle className="text-base sm:text-lg md:text-2xl xl:text-[26px] font-black text-white landscape:text-sm landscape:sm:text-base landscape:md:text-xl landscape:xl:text-[26px]">
                          ยืนยันการออกจากเรื่องราว
                        </DialogTitle>
                      </DialogHeader>
                      <DialogClose
                        onClick={() => {
                          onCancelExit();
                          playClickSound();
                        }}
                        className="py-2 transition-all group cursor-pointer"
                      >
                        <XIcon
                          strokeWidth={2.5}
                          className="text-white group-hover:text-[#FF2D77] group-hover:rotate-90 transition-all duration-300  size-4 md:size-5 lg:size-6 landscape:size-5 landscape:md:size-6"
                        />
                      </DialogClose>
                    </div>
                  </div>
                  <div className="px-3 lg:px-2 xl:px-1 pb-2 space-y-3 lg:space-y-6">
                    <div className="relative group">
                      <p className="text-sm sm:text-base md:text-xl font-medium text-white/90 leading-relaxed landscape:text-xs landscape:sm:text-sm landscape:md:text-lg">
                        หากคุณออกจากเรื่องราวตอนนี้
                        <span className="font-semibold text-[#FF2D77] ">
                          <br />
                          จะไม่มีการบันทึกความคืบหน้าการเล่น
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-row gap-2 md:gap-3 lg:gap-4">
                      <button
                        onClick={() => {
                          onCancelExit();
                          playClickSound();
                        }}
                        className="flex-1 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm sm:text-base md:text-xl font-semibold transition-all duration-300 active:scale-95 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/20 landscape:text-xs landscape:sm:text-sm landscape:md:text-lg landscape:lg:text-xl landscape:py-2 landscape:sm:py-2.75 landscape:md:py-3 landscape:lg:py-4"
                      >
                        เล่นต่อ
                      </button>
                      <button
                        onClick={() => {
                          onConfirmExit();
                          playClickSound();
                        }}
                        className="flex-1 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-[#E51E5A] hover:bg-[#cf1d56] text-white text-sm sm:text-base md:text-xl font-semibold shadow-[0_0_20px_rgba(255,45,119,0.3)] transition-all duration-300 active:scale-95 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77] relative overflow-hidden group landscape:text-xs landscape:sm:text-sm landscape:md:text-lg landscape:lg:text-xl landscape:py-2 landscape:sm:py-2.75 landscape:md:py-3 landscape:lg:py-4"
                      >
                        ยืนยันการออก
                      </button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
            {/* Dropdown Menu */}
            {!isStoryPage && (
              <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    onClick={playClickSound}
                    aria-label={open ? "ปิดเมนู" : "เปิดเมนูนำทาง"}
                    className="pointer-events-auto cursor-pointer group flex items-center justify-center w-6.25 h-6.25 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-13 2xl:w-12 3xl:w-14 lg:h-13 2xl:h-12 3xl:h-14 rounded-full bg-[#0a1635]/90 text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95 border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77]"
                  >
                    <div className="relative flex items-center justify-center w-full h-full">
                      <Menu
                        strokeWidth={2.5}
                        aria-hidden="true"
                        className={`absolute size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] 
                        ${open ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100 group-hover:text-white"}`}
                      />
                      <X
                        strokeWidth={2.5}
                        aria-hidden="true"
                        className={`absolute size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] 
                        ${open ? "opacity-100 rotate-0 scale-100 text-[#E51E5A]" : "opacity-0 -rotate-90 scale-50"}`}
                      />
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={12}
                  className="w-full rounded-xl border border-white/10 bg-[#0a1635]/75 backdrop-blur-sm px-0 py-1 sm:p-1.25 md:p-1.5 lg:p.1-.75 xl:p-2 text-white shadow-xl"
                >
                  {menuItems.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => {
                        scrollToSection(item.href);
                        setOpen(false);
                        playClickSound();
                      }}
                      className={`group relative flex items-center justify-between gap-1.5 sm:gap-2.5 lg:gap-3.5 text-xs sm:text-sm md:text-base lg:text-lg 3xl:text-xl cursor-pointer rounded-lg px-3.5 py-2.5 3xl:py-3 font-medium transition-all duration-300 ease-out outline-none overflow-hidden focus:bg-transparent focus:text-[#FF2D77]
                    ${activeSection === item.href ? "text-[#FF2D77]" : "text-white hover:text-[#FF2D77]"}
                  `}
                    >
                      <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                      <span
                        className={`relative z-10 transition-transform duration-300 ${activeSection !== item.href ? "group-hover:translate-x-2" : ""}`}
                      >
                        {item.title}
                      </span>
                      <div className="relative z-10 flex items-center">
                        {activeSection === item.href && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{
                              duration: 0.4,
                              type: "spring",
                              stiffness: 200,
                            }}
                          >
                            <Eye
                              className="size-4 sm:size-5 lg:size-6 xl:size-7 pb-px sm:pb-0.75 xl:pb-1.25 text-[#FF2D77] drop-shadow-[0_0_3px_rgba(255,45,119,0.6)]"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </motion.div>
                        )}
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {/* Close Navbar Button */}
            {isStoryPage && isStoryStarted && (
              <button
                type="button"
                aria-label="ซ่อนแถบนำทาง"
                onClick={() => {
                  setIsManualShow(false);
                  playClickSound();
                }}
                className="pointer-events-auto cursor-pointer group flex items-center justify-center w-6.25 h-6.25 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-13 2xl:w-12 3xl:w-14 lg:h-13 2xl:h-12 3xl:h-14 landscape:w-6 landscape:sm:w-8 landscape:md:w-10 landscape:lg:w-13 landscape::h-6 landscape:sm:h-8 landscape:md:h-10 landscape:lg:h-13 rounded-full bg-[#0a1635]/90 text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95 border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D77]"
              >
                <XIcon
                  strokeWidth={2.5}
                  className="size-3.25 sm:size-4 md:size-5 lg:size-6 3xl:size-7 text-[#FF2D77]"
                />
              </button>
            )}
          </div>
        </nav>
      </motion.header>
    </>
  );
}
