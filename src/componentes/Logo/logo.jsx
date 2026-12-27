import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Logo.css';

export function Logo() {
  return (
    <Link to="/" className="logo-etec-orienta">
      <GraduationCap size={34} color="#B20000" strokeWidth={2.2} />
      <span className="logo-texto">ETEC Orienta</span>
    </Link>
  );
}
