import mark from "../assets/mark.png";

/** Photo de profil, ou initiales, ou à défaut le logo SaoCheck. */
export default function Avatar({ src, initials, size = 84, className = "" }: { src?: string; initials?: string; size?: number; className?: string }) {
  const radius = Math.round(size * 0.31);
  if (src) {
    return <img src={src} alt="" className={`flex-none object-cover ${className}`} style={{ width: size, height: size, borderRadius: radius }} />;
  }
  return (
    <span className={`flex flex-none items-center justify-center bg-white ${className}`} style={{ width: size, height: size, borderRadius: radius }}>
      {initials ? (
        <span className="font-semibold text-brand" style={{ fontSize: size * 0.34 }}>
          {initials}
        </span>
      ) : (
        <img src={mark} alt="" style={{ width: size * 0.66, height: size * 0.66 }} className="object-contain" />
      )}
    </span>
  );
}
