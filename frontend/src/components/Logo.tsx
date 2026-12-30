import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  to?: string;
}

export function Logo({ className = 'text-2xl', to = '/' }: LogoProps) {
  return (
    <Link
      to={to}
      className={`inline-flex items-baseline font-extrabold tracking-tight select-none ${className}`}
      aria-label="QRCoder Home"
    >
      <span className="text-[#FE2C55]">QR</span>
      <span className="text-[#111111]">Coder</span>
    </Link>
  );
}
