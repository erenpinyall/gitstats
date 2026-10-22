import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const isTouchDevice =
  typeof window !== "undefined" && "ontouchstart" in window;

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mouse Spotlight / Cursor Glow — DOM'u doğrudan günceller (React re-render yok)
export function MouseSpotlight() {
  const ref = useRef(null);

  useEffect(() => {
    if (isTouchDevice || prefersReducedMotion) return;
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    let lastEvent = null;

    const draw = () => {
      raf = 0;
      if (!lastEvent) return;
      el.style.transform = `translate3d(${lastEvent.clientX - 200}px, ${
        lastEvent.clientY - 200
      }px, 0)`;
      el.style.opacity = "1";
    };

    const handleMove = (e) => {
      lastEvent = e;
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const handleLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  if (isTouchDevice || prefersReducedMotion) return null;

  return (
    <div
      ref={ref}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "400px",
        height: "400px",
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(0, 255, 136, 0.07) 0%, transparent 70%)",
        pointerEvents: "none",
        opacity: 0,
        willChange: "transform, opacity",
        zIndex: 0,
      }}
    />
  );
}

// Scroll Reveal Animation — görünür olmayan öğelerde animasyon başlatmaz
export function ScrollReveal({ children, delay = 0, className = "", style = {} }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 34 }}
      animate={isInView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

// 3D Tilt Card — transform doğrudan DOM'a yazılır, React state kullanılmaz
export function TiltCard({
  children,
  className = "",
  style = {},
  onClick,
  maxTilt = 6,
  ...rest
}) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (isTouchDevice || prefersReducedMotion) return;
    const el = cardRef.current;
    if (!el) return;

    let raf = 0;
    let target = null;

    const apply = () => {
      raf = 0;
      if (!target) return;
      el.style.transform = target;
    };

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotateX = (-y / (rect.height / 2)) * maxTilt;
      const rotateY = (x / (rect.width / 2)) * maxTilt;
      target = `perspective(1000px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const handleLeave = () => {
      target = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
      if (!raf) raf = requestAnimationFrame(apply);
    };

    el.addEventListener("mousemove", handleMove, { passive: true });
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [maxTilt]);

  return (
    <div
      ref={cardRef}
      className={className}
      style={{
        ...style,
        transition: "transform 0.2s ease-out",
        willChange: "transform",
      }}
      onClick={onClick}
      {...rest}
    >
      {children}
    </div>
  );
}

// Magnetic Button
export function MagneticButton({
  children,
  className = "",
  style = {},
  onClick,
  disabled = false,
}) {
  const buttonRef = useRef(null);

  useEffect(() => {
    if (isTouchDevice || prefersReducedMotion || disabled) return;
    const el = buttonRef.current;
    if (!el) return;

    let raf = 0;
    let target = null;

    const apply = () => {
      raf = 0;
      if (!target) return;
      el.style.transform = target;
    };

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      target = `translate3d(${(x * 0.18).toFixed(1)}px, ${(y * 0.3).toFixed(
        1
      )}px, 0)`;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const handleLeave = () => {
      target = "translate3d(0, 0, 0)";
      if (!raf) raf = requestAnimationFrame(apply);
    };

    el.addEventListener("mousemove", handleMove, { passive: true });
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [disabled]);

  return (
    <button
      ref={buttonRef}
      className={className}
      style={{
        ...style,
        transition: "transform 0.25s cubic-bezier(.34,1.56,.64,1)",
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translate3d(0, 0, 0)";
      }}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

// Animated Counter — tek seferlik IntersectionObserver, hafif rAF döngüsü
export function AnimatedCounter({ value, duration = 1400 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setCount(value);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        observer.disconnect();

        let raf = 0;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(eased * value));
          if (progress < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return <span ref={ref}>{(count || 0).toLocaleString("tr-TR")}</span>;
}

// Scroll Progress Bar — re-render yok, sadece transform scaleX
export function ScrollProgressBar() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const total =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = total > 0 ? window.scrollY / total : 0;
      el.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
    };

    const handleScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    update();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        height: "3px",
        width: "100%",
        transformOrigin: "0 50%",
        transform: "scaleX(0)",
        background: "linear-gradient(90deg, #00ff88, #7c3aed, #00bfff)",
        zIndex: 10000,
        willChange: "transform",
      }}
    />
  );
}
