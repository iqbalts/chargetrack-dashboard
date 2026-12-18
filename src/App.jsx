import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, updateDoc, deleteDoc, onSnapshot, collection } from 'firebase/firestore';
import { ClipboardList, CalendarCheck, AlertTriangle, ClipboardCheck, History as HistoryIcon, Package as PackageIcon, CalendarDays, BarChart3, Database, Zap, Users } from 'lucide-react';
import MaintenanceModule from './components/maintenance/MaintenanceModule.jsx';

// --- Custom Icons ---
const Activity = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>;
const Home = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
const Calendar = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg>;
const Settings = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73-.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1-1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>;
const Search = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>;
const Trash2 = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line></svg>;
const Plus = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>;
const LogOut = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" x2="9" y1="12" y2="12"></line></svg>;
const Lock = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const Mail = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>;
const Key = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="7.5" cy="15.5" r="5.5"></circle><path d="m21 2-9.6 9.6"></path><path d="m15.5 7.5 3 3L22 7l-3-3"></path></svg>;
const Edit2 = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>;
const Check = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12"></polyline></svg>;
const ChevronLeft = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m15 18-6-6 6-6"></path></svg>;
const ChevronRight = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"></path></svg>;
const Info = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>;
const X = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const Clock = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const ArrowUpDown = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></svg>;
const ArrowUp = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>;
const ArrowDown = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m19 12-7 7-7-7"/><path d="M12 5v14"/></svg>;
const ExternalLink = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>;
const ImageIcon = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>;
const Folder = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>;
const Save = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>;
const FilterIcon = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>;
const Download = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>;
const Menu = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>;
const LayoutGrid = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="7" height="7" x="3" y="3" rx="1"></rect>
    <rect width="7" height="7" x="14" y="3" rx="1"></rect>
    <rect width="7" height="7" x="14" y="14" rx="1"></rect>
    <rect width="7" height="7" x="3" y="14" rx="1"></rect>
  </svg>
);
const Star = ({ className, filled }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

// --- Ilustrasi Kartu Ruang Kerja ---
const ProjectIllustration = () => (
  <svg viewBox="0 0 360 210" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full max-w-[300px] transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1">
    {/* Isometric Blueprint Base */}
    <path d="M180 185L72 128L180 71L288 128L180 185Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M180 175L92 128L180 81L268 128L180 175Z" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" strokeDasharray="4 3" />
    {/* Blueprint Grid Lines */}
    <path d="M126 110L214 157M150 97L238 144M138 153L226 106M162 166L250 119" stroke="#BFDBFE" strokeWidth="1.2" />
    {/* EV Charging Pedestals */}
    {/* Pedestal 1 */}
    <g>
      <path d="M106 116V68L124 58V106L106 116Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M96 110V62L106 68V116L96 110Z" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M96 62L114 52L124 58L106 68L96 62Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="110" y="70" width="10" height="14" rx="2" fill="#2563EB" transform="skewY(-28) translate(0, 56)" />
      <path d="M116 88L112 94H116L113 101" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* Pedestal 2 */}
    <g>
      <path d="M142 98V50L160 40V88L142 98Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M132 92V44L142 50V98L132 92Z" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M132 44L150 34L160 40L142 50L132 44Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M152 70L148 76H152L149 83" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* Floating EV Map Pin */}
    <g className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
      <path d="M84 48C84 36.954 92.954 28 104 28C115.046 28 124 36.954 124 48C124 62 104 78 104 78C104 78 84 62 84 48Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="104" cy="48" r="11" fill="#FFFFFF" />
      <text x="104" y="52" textAnchor="middle" fill="#1E3A8A" fontSize="10" fontWeight="800" fontFamily="sans-serif">EV</text>
    </g>
    {/* Progress Chart Screen */}
    <g className="transition-transform duration-500 ease-out group-hover:translate-x-1">
      <path d="M210 92V32L284 72V132L210 92Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M216 86V42L278 75V119L216 86Z" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
      {/* Chart Bars */}
      <path d="M226 88V72L236 77V93L226 88Z" fill="#93C5FD" />
      <path d="M241 96V68L251 73V101L241 96Z" fill="#60A5FA" />
      <path d="M256 104V62L266 67V109L256 104Z" fill="#2563EB" />
      {/* Trend Line */}
      <path d="M226 68L244 65L254 58L270 54" stroke="#1D4ED8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M263 51L270 54L266 61" stroke="#1D4ED8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* Milestone Flags */}
    <g>
      <path d="M222 162V136" stroke="#1E3A8A" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M222 136L238 144L222 152V136Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M246 150V124" stroke="#1E3A8A" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M246 124L262 132L246 140V124Z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M270 138V112" stroke="#1E3A8A" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M270 112L286 120L270 128V112Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.5" strokeLinejoin="round" />
    </g>
    {/* Small Tablet Device */}
    <path d="M138 176L114 163L130 154L154 167L138 176Z" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M135 162L131 166H135L132 170" stroke="#1E40AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MaintenanceIllustration = () => (
  <svg viewBox="0 0 360 210" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full max-w-[300px] transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1">
    {/* Ground Soft Shadow */}
    <ellipse cx="182" cy="170" rx="108" ry="18" fill="#D1FAE5" />
    {/* Central Charger Station */}
    <g>
      <path d="M174 166L150 153L182 136L206 149L174 166Z" fill="#A7F3D0" stroke="#064E3B" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M176 154V48L208 32V138L176 154Z" fill="#FFFFFF" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M148 139V33L176 48V154L148 139Z" fill="#ECFDF5" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M148 33L180 17L208 32L176 48L148 33Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Screen */}
      <path d="M154 54L170 62V84L154 76V54Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="162" cy="96" r="6" fill="#D1FAE5" stroke="#064E3B" strokeWidth="1.5" />
      {/* Lightning Icon */}
      <path d="M164 112L157 121H163L159 130L168 119H162L164 112Z" fill="#10B981" />
      {/* Cable */}
      <path d="M208 82C228 84 226 124 208 128" stroke="#064E3B" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M204 68L216 62V84L204 90V68Z" fill="#34D399" stroke="#064E3B" strokeWidth="1.5" strokeLinejoin="round" />
    </g>
    {/* Toolbox Left */}
    <g>
      <path d="M108 148L78 132V104L108 120V148Z" fill="#FFFFFF" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M108 148L134 134V106L108 120V148Z" fill="#A7F3D0" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M78 104L104 90L134 106L108 120L78 104Z" fill="#D1FAE5" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M96 98C96 90 112 88 116 96" stroke="#064E3B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <rect x="92" y="114" width="6" height="8" rx="1" fill="#059669" transform="skewY(28) translate(0, -48)" />
    </g>
    {/* Crossed Wrench & Screwdriver */}
    <g className="transition-transform duration-500 ease-out group-hover:-rotate-6 origin-[106px_64px]">
      <path d="M90 80L122 48" stroke="#064E3B" strokeWidth="5" strokeLinecap="round" />
      <path d="M90 80L122 48" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M124 80L94 50" stroke="#064E3B" strokeWidth="5" strokeLinecap="round" />
      <path d="M124 80L94 50" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="91" cy="47" r="7" fill="#FFFFFF" stroke="#064E3B" strokeWidth="1.8" />
      <circle cx="90" cy="46" r="2.5" fill="#ECFDF5" />
    </g>
    {/* Gauge Panel */}
    <g>
      <rect x="66" y="148" width="58" height="26" rx="5" fill="#FFFFFF" stroke="#064E3B" strokeWidth="1.6" />
      <path d="M74 166A6 6 0 0 1 86 166" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M80 166L83 160" stroke="#064E3B" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M89 166A6 6 0 0 1 101 166" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M95 166L92 160" stroke="#064E3B" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M104 166A6 6 0 0 1 116 166" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M110 166L113 161" stroke="#064E3B" strokeWidth="1.6" strokeLinecap="round" />
    </g>
    {/* Inspection Clipboard Right */}
    <g className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:translate-x-1">
      <rect x="234" y="34" width="54" height="72" rx="6" fill="#FFFFFF" stroke="#064E3B" strokeWidth="1.8" />
      <rect x="249" y="28" width="24" height="11" rx="3" fill="#10B981" stroke="#064E3B" strokeWidth="1.6" />
      <path d="M244 54L247 57L252 51" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="257" y1="54" x2="278" y2="54" stroke="#A7F3D0" strokeWidth="3" strokeLinecap="round" />
      <path d="M244 70L247 73L252 67" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="257" y1="70" x2="278" y2="70" stroke="#A7F3D0" strokeWidth="3" strokeLinecap="round" />
      <path d="M244 86L247 89L252 83" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="257" y1="86" x2="278" y2="86" stroke="#A7F3D0" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* Sparepart Box */}
    <g>
      <path d="M248 164L224 151V128L248 141V164Z" fill="#FFFFFF" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M248 164L276 149V126L248 141V164Z" fill="#D1FAE5" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M224 128L252 113L276 126L248 141L224 128Z" fill="#A7F3D0" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M236 121L264 136" stroke="#064E3B" strokeWidth="1.5" strokeDasharray="3 2" />
    </g>
  </svg>
);

// --- KONFIGURASI PUSAT ---
const KATEGORI_LIST = ['Umum', 'SPBU', 'Rest Area'];

const DOKUMEN_ITEMS = [
  { key: 'sld', label: 'SLD', type: 'link' },
  { key: 'panel', label: 'Diagram Panel', type: 'link' },
  { key: 'layout', label: 'Layout', type: 'link' },
  { key: 'slo', label: 'SLO & NIDI', type: 'link' },
  { key: 'proyeksi3d', label: 'Gambar Proyeksi 3D (Not mandatory)', type: 'link' }
];

const IZIN_ITEMS = [
  { key: 'ossDasar', label: 'Persyaratan Dasar (OSS)', type: 'link' },
  { key: 'nku', label: 'Nomor Kegiatan Usaha', type: 'text', placeholder: 'Input NKU...' },
  { key: 'suratPemrakarsa', label: 'Surat Pemrakarsa', type: 'link' },
  { key: 'perjanjianSewa', label: 'Perjanjian Sewa / Pinjam Pakai Lahan', type: 'link' },
  { key: 'nomorTataRuang', label: 'Nomor Tata Ruang', type: 'text', placeholder: 'Input Nomor Tata Ruang...' },
  { key: 'amdalnet', label: 'AMDALNET', type: 'link' },
  { key: 'petaTapak', label: 'Peta Tapak Proyek', type: 'link' },
  { key: 'shp', label: 'SHP Polygon', type: 'link' },
  { key: 'ossBerusaha', label: 'Perizinan Berusaha (OSS)', type: 'link' },
  { key: 'iuptl', label: 'IUPTL', type: 'link' }
];

const STAGE_NAME_MAP = {
  survey: 'Early Survey', teknis: 'Survey Teknis', dokumen: 'Dokumen Teknis', 
  pln: 'Survey PLN', izin: 'Perizinan', vendor: 'Penawaran Vendor', 
  sales: 'Sales Calculator', pks: 'PKS', instalasi: 'Proses Instalasi', testing: 'Testing & Comm.',
  operasional: 'Operasional'
};

const FILTER_SECTIONS = [
  { id: 'kategori', title: 'Kategori Lokasi', options: ['Umum', 'SPBU', 'Rest Area'] },
  { id: 'brand', title: 'Brand Charger', options: ['TIDE', 'Moderntec', 'Teison', 'Starcharge'] },
  { id: 'statusAkhir', title: 'Status Akhir', options: ['Menunggu', 'Proses', 'Beroperasi'] },
  { id: 'survey', title: 'Early Survey', options: ['Belum', 'Proses', 'Selesai', 'Jadwal'] },
  { id: 'teknis', title: 'Survey Teknis', options: ['Belum', 'Proses', 'Selesai', 'Jadwal'] },
  { id: 'dokumen', title: 'Dokumen Teknis', options: ['Belum', 'Proses', 'Selesai'] },
  { id: 'pln', title: 'Survey PLN', options: ['Belum', 'Proses', 'Selesai', 'Non PLN', 'Jadwal'] },
  { id: 'izin', title: 'Perizinan', options: ['Belum', 'Proses', 'Selesai'] },
  { id: 'vendor', title: 'Penawaran Vendor', options: ['Belum', 'Proses', 'Selesai'] },
  { id: 'sales', title: 'Sales Calculator', options: ['Belum', 'Proses', 'Selesai'] },
  { id: 'pks', title: 'PKS', options: ['Belum', 'Proses', 'Selesai'] },
  { id: 'instalasi', title: 'Proses Instalasi', options: ['Belum', 'Proses', 'Selesai', 'Jadwal'] },
  { id: 'testing', title: 'Testing & Comm.', options: ['Belum', 'Proses', 'Selesai', 'Jadwal'] },
  { id: 'operasional', title: 'Operasional', options: ['Belum Beroperasi', 'Beroperasi', 'Tidak Beroperasi'] },
];

const INITIAL_FILTERS = {
  kategori: [], brand: [], statusAkhir: [], survey: [], teknis: [], dokumen: [], 
  pln: [], izin: [], vendor: [], sales: [], pks: [], instalasi: [], testing: [], operasional: []
};

// --- Firebase Initialization ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "caztrack-app.firebaseapp.com",
  projectId: "caztrack-app",
  storageBucket: "caztrack-app.firebasestorage.app",
  messagingSenderId: "952486734549",
  appId: "1:952486734549:web:6e4ce8083a8aaa4fbad05c"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'caztrack-v1';

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [isFirebaseLoaded, setIsFirebaseLoaded] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null); // null | 'project' | 'maintenance' | 'system'
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Viewer', password: '', accessProject: true, accessMaintenance: true });
  const [editUserModal, setEditUserModal] = useState({ isOpen: false, id: null, name: '', email: '', role: '', newPassword: '', accessProject: true, accessMaintenance: true });
  
  const [historyModal, setHistoryModal] = useState({ isOpen: false, location: null }); 
  
  const [formDraft, setFormDraft] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'no', direction: 'asc' });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  
  // MOBILE MENU STATE
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMaintenanceGroups, setExpandedMaintenanceGroups] = useState(['operations']);

  // GLOBAL PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); 

  const activeFilterCount = Object.values(filters).reduce((acc, curr) => acc + curr.length, 0);
  const canPinLocations = ['Admin', 'Editor'].includes(currentUser?.role);
  const hasProjectAccess = currentUser ? currentUser.accessProject !== false : false;
  const hasMaintenanceAccess = currentUser ? currentUser.accessMaintenance !== false : false;
  const canSwitchWorkspace = hasProjectAccess && hasMaintenanceAccess;

  const getFormattedTime = () => {
    return new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const handleSelectWorkspace = (workspace) => {
    setFormDraft(null);
    setIsMobileMenuOpen(false);
    setSelectedWorkspace(workspace);
    localStorage.setItem('caztrack_workspace', workspace);
    if (workspace === 'project') {
      setActiveTab('dashboard');
    } else if (workspace === 'maintenance') {
      setActiveTab('maintenance-overview');
    } else if (workspace === 'system') {
      setActiveTab('settings');
    }
  };

  const handleBackToWorkspaceSelector = () => {
    setFormDraft(null);
    setIsMobileMenuOpen(false);
    setSelectedWorkspace(null);
    localStorage.removeItem('caztrack_workspace');
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, searchQuery, activeTab]);

  useEffect(() => {
    if (!currentUser) return;
    if (hasProjectAccess && !hasMaintenanceAccess && selectedWorkspace !== 'project' && selectedWorkspace !== 'system') {
      setSelectedWorkspace('project');
      setActiveTab('dashboard');
      localStorage.setItem('caztrack_workspace', 'project');
    } else if (!hasProjectAccess && hasMaintenanceAccess && selectedWorkspace !== 'maintenance' && selectedWorkspace !== 'system') {
      setSelectedWorkspace('maintenance');
      setActiveTab('maintenance-overview');
      localStorage.setItem('caztrack_workspace', 'maintenance');
    } else if (!hasProjectAccess && !hasMaintenanceAccess && currentUser.role === 'Admin' && selectedWorkspace !== 'system') {
      setSelectedWorkspace('system');
      setActiveTab('settings');
      localStorage.setItem('caztrack_workspace', 'system');
    }
  }, [currentUser, hasProjectAccess, hasMaintenanceAccess, selectedWorkspace]);

  useEffect(() => {
    const handleMaintenanceNavigation = (event) => {
      if (event.detail) {
        setActiveTab(event.detail);
        if (event.detail.startsWith('maintenance-')) {
          setSelectedWorkspace('maintenance');
          localStorage.setItem('caztrack_workspace', 'maintenance');
        }
      }
    };
    window.addEventListener('chargetrack-maintenance-nav', handleMaintenanceNavigation);
    return () => window.removeEventListener('chargetrack-maintenance-nav', handleMaintenanceNavigation);
  }, []);

  useEffect(() => {
    const INACTIVITY_LIMIT = 30 * 60 * 1000;
    const storedUser = localStorage.getItem('caztrack_user');
    const lastActivity = localStorage.getItem('caztrack_lastActivity');

    if (storedUser && lastActivity) {
      if (Date.now() - parseInt(lastActivity) < INACTIVITY_LIMIT) {
        const parsedUser = JSON.parse(storedUser);
        const canProj = parsedUser.accessProject !== false;
        const canMaint = parsedUser.accessMaintenance !== false;
        const savedWorkspace = localStorage.getItem('caztrack_workspace');

        setCurrentUser(parsedUser);
        localStorage.setItem('caztrack_lastActivity', Date.now().toString());

        if (canProj && !canMaint) {
          setSelectedWorkspace('project');
          setActiveTab('dashboard');
        } else if (!canProj && canMaint) {
          setSelectedWorkspace('maintenance');
          setActiveTab('maintenance-overview');
        } else if (savedWorkspace === 'project' && canProj) {
          setSelectedWorkspace('project');
          setActiveTab('dashboard');
        } else if (savedWorkspace === 'maintenance' && canMaint) {
          setSelectedWorkspace('maintenance');
          setActiveTab('maintenance-overview');
        } else if (savedWorkspace === 'system' && parsedUser.role === 'Admin') {
          setSelectedWorkspace('system');
          setActiveTab('settings');
        } else {
          setSelectedWorkspace(null);
        }
      } else {
        localStorage.removeItem('caztrack_user');
        localStorage.removeItem('caztrack_lastActivity');
        localStorage.removeItem('caztrack_workspace');
      }
    }

    let throttleTimer;
    const handleUserActivity = () => {
      if (throttleTimer) return;
      throttleTimer = setTimeout(() => {
        localStorage.setItem('caztrack_lastActivity', Date.now().toString());
        throttleTimer = null;
      }, 1000);
    };

    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('click', handleUserActivity);
    window.addEventListener('scroll', handleUserActivity);

    const interval = setInterval(() => {
      const currentLastActivity = localStorage.getItem('caztrack_lastActivity');
      if (currentLastActivity && (Date.now() - parseInt(currentLastActivity) >= INACTIVITY_LIMIT)) {
        setCurrentUser(null);
        setSelectedWorkspace(null);
        localStorage.removeItem('caztrack_user');
        localStorage.removeItem('caztrack_lastActivity');
        localStorage.removeItem('caztrack_workspace');
      }
    }, 60000);

    return () => {
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('click', handleUserActivity);
      window.removeEventListener('scroll', handleUserActivity);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      try { await signInAnonymously(auth); } catch (err) {}
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => { setFirebaseUser(user); });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const locsRef = collection(db, 'artifacts', appId, 'public', 'data', 'locations');
    let seededUsers = false;

    const unsubUsers = onSnapshot(usersRef, (snapshot) => {
      if (snapshot.empty && !seededUsers) {
        seededUsers = true;
        const defaultUsers = [
          { id: '1', name: 'Admin EV', email: 'admin@cazgo.id', role: 'Admin', password: 'admin', accessProject: true, accessMaintenance: true },
          { id: '2', name: 'Budi P.', email: 'budi@cazgo.id', role: 'Editor', password: 'budi', accessProject: true, accessMaintenance: true },
          { id: '3', name: 'Siti A.', email: 'siti@cazgo.id', role: 'Viewer', password: 'siti', accessProject: true, accessMaintenance: true }
        ];
        defaultUsers.forEach(u => setDoc(doc(usersRef, u.id), u));
      } else {
        setUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    });

    const unsubLocs = onSnapshot(locsRef, (snapshot) => {
      setLocations(snapshot.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => parseInt(b.id) - parseInt(a.id)));
      setIsFirebaseLoaded(true);
    });

    return () => { unsubUsers(); unsubLocs(); };
  }, [firebaseUser]);

  const handleLogin = (e) => {
    e.preventDefault();
    const user = users.find(u => u.email === loginForm.email && u.password === loginForm.password);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('caztrack_user', JSON.stringify(user));
      localStorage.setItem('caztrack_lastActivity', Date.now().toString());
      setLoginError('');

      const canProj = user.accessProject !== false;
      const canMaint = user.accessMaintenance !== false;

      if (canProj && canMaint) {
        setSelectedWorkspace(null);
        localStorage.removeItem('caztrack_workspace');
      } else if (canProj) {
        setSelectedWorkspace('project');
        setActiveTab('dashboard');
        localStorage.setItem('caztrack_workspace', 'project');
      } else if (canMaint) {
        setSelectedWorkspace('maintenance');
        setActiveTab('maintenance-overview');
        localStorage.setItem('caztrack_workspace', 'maintenance');
      } else if (user.role === 'Admin') {
        setSelectedWorkspace('system');
        setActiveTab('settings');
        localStorage.setItem('caztrack_workspace', 'system');
      } else {
        setSelectedWorkspace(null);
        localStorage.removeItem('caztrack_workspace');
      }
    } else {
      setLoginError('Email atau password salah!');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedWorkspace(null);
    setFormDraft(null);
    setLoginForm({ email: '', password: '' });
    localStorage.removeItem('caztrack_user');
    localStorage.removeItem('caztrack_lastActivity');
    localStorage.removeItem('caztrack_workspace');
  };

  const calculateProgress = (loc) => {
    const stages = [loc.survey, loc.teknis, loc.dokumen, loc.pln, loc.izin, loc.vendor, loc.sales, loc.pks, loc.instalasi, loc.testing, loc.operasional];
    const completed = stages.filter(s => (s && s.startsWith('Selesai')) || (s && s.startsWith('Beroperasi')) || s === 'Non PLN').length;
    return Math.round((completed / 11) * 100); 
  };

  const getStatusAkhir = (progress) => {
    if (progress === 0) return { text: 'Menunggu', color: 'text-slate-500', dot: 'bg-slate-500' };
    if (progress === 100) return { text: 'Beroperasi', color: 'text-green-600', dot: 'bg-green-500' };
    return { text: 'Proses', color: 'text-amber-600', dot: 'bg-amber-500' };
  };

  const handleTogglePin = async (loc) => {
    if (!firebaseUser || !['Admin', 'Editor'].includes(currentUser?.role)) return;
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'locations', loc.id.toString()), {
      isPinned: !loc.isPinned
    });
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (newUser.name && newUser.email && newUser.password) {
      const newId = Date.now().toString();
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', newId), { ...newUser, id: newId });
      setNewUser({ name: '', email: '', role: 'Viewer', password: '', accessProject: true, accessMaintenance: true });
    }
  };

  const handleDeleteUser = async (id) => {
    if (firebaseUser) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', id.toString()));
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!firebaseUser || !editUserModal.id) return;
    
    const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', editUserModal.id.toString());
    const updates = {};
    
    if (currentUser.role === 'Admin') {
      if (editUserModal.name) updates.name = editUserModal.name;
      if (editUserModal.email) updates.email = editUserModal.email;
      if (editUserModal.role) updates.role = editUserModal.role;
      updates.accessProject = editUserModal.accessProject;
      updates.accessMaintenance = editUserModal.accessMaintenance;
    }
    
    if (editUserModal.newPassword) {
      updates.password = editUserModal.newPassword;
    }

    if (Object.keys(updates).length > 0) {
      await updateDoc(userRef, updates);
      if (editUserModal.id === currentUser.id) {
        const updatedUser = { ...currentUser, ...updates };
        setCurrentUser(updatedUser);
        localStorage.setItem('caztrack_user', JSON.stringify(updatedUser));

        const stillProj = updatedUser.accessProject !== false;
        const stillMaint = updatedUser.accessMaintenance !== false;
        if (selectedWorkspace === 'project' && !stillProj) {
          if (stillMaint) handleSelectWorkspace('maintenance');
          else if (updatedUser.role === 'Admin') handleSelectWorkspace('system');
          else handleBackToWorkspaceSelector();
        } else if (selectedWorkspace === 'maintenance' && !stillMaint) {
          if (stillProj) handleSelectWorkspace('project');
          else if (updatedUser.role === 'Admin') handleSelectWorkspace('system');
          else handleBackToWorkspaceSelector();
        }
      }
    }
    
    setEditUserModal({ isOpen: false, id: null, name: '', email: '', role: '', newPassword: '', accessProject: true, accessMaintenance: true });
  };

  const handleDeleteLocation = async (id) => {
    if (firebaseUser && window.confirm("Yakin bray mau ngapus lokasi ini secara permanen?")) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'locations', id.toString()));
    }
  };

  const handleOpenAddForm = () => {
    setFormDraft({
      isNew: true,
      id: Date.now().toString(), 
      isPinned: false,
      kategori: 'Umum',
      lokasi: '', gmapsLink: '', chargers: [], pics: [], keterangan: '',
      survey: 'Belum', teknis: 'Belum', dokumen: 'Belum', pln: 'Belum', izin: 'Belum', 
      vendor: 'Belum', sales: 'Belum', pks: 'Belum', instalasi: 'Belum', testing: 'Belum', operasional: 'Belum Beroperasi',
      surveyLinks: [], teknisLinks: [], plnLinks: [], instalasiLinks: [], testingLinks: [],
      surveyFolderLink: '', teknisFolderLink: '', plnFolderLink: '', instalasiFolderLink: '', testingFolderLink: '', vendorFolderLink: '', salesFolderLink: '', pksFolderLink: '', operasionalFolderLink: '',
      dokumenChecklist: DOKUMEN_ITEMS.reduce((acc, curr) => ({ ...acc, [curr.key]: { checked: false, link: '' } }), {}),
      izinChecklist: IZIN_ITEMS.reduce((acc, curr) => ({ ...acc, [curr.key]: { checked: false, link: '' } }), {}),
      logs: []
    });
  };

  const handleOpenEditForm = (loc) => {
    setFormDraft(JSON.parse(JSON.stringify(loc)));
  };

  const updateDraftField = (field, value) => {
    setFormDraft(prev => ({ ...prev, [field]: value }));
  };

  const handleDraftArrayAdd = (field, defaultItem) => {
    setFormDraft(prev => ({ ...prev, [field]: [...(prev[field] || []), defaultItem] }));
  };

  const handleDraftArrayRemove = (field, index) => {
    setFormDraft(prev => {
      const newArr = [...(prev[field] || [])];
      newArr.splice(index, 1);
      return { ...prev, [field]: newArr };
    });
  };

  const handleDraftArrayUpdate = (field, index, key, value) => {
    setFormDraft(prev => {
      const newArr = [...(prev[field] || [])];
      newArr[index] = { ...newArr[index], [key]: value };
      return { ...prev, [field]: newArr };
    });
  };

  const handleDraftArrayUpdateString = (field, index, value) => {
    setFormDraft(prev => {
      const newArr = [...(prev[field] || [])];
      newArr[index] = value;
      return { ...prev, [field]: newArr };
    });
  };

  const handleSaveForm = async () => {
    if (!firebaseUser || !formDraft) return;

    if (formDraft.isNew) {
      const newLog = { user: currentUser.name, action: "Membuat data lokasi baru", time: getFormattedTime() };
      const locationToSave = { ...formDraft, logs: [newLog] };
      delete locationToSave.isNew;
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'locations', locationToSave.id), locationToSave);
    } else {
      const originalLoc = locations.find(l => l.id === formDraft.id);
      if (!originalLoc) return;

      const updates = {};
      const newLogs = [];

      if ((originalLoc.kategori || 'Umum') !== (formDraft.kategori || 'Umum')) {
        updates.kategori = formDraft.kategori || 'Umum';
        newLogs.push({ user: currentUser.name, action: `Mengubah Kategori dari "${originalLoc.kategori || 'Umum'}" menjadi "${formDraft.kategori || 'Umum'}"`, time: getFormattedTime() });
      }

      if (originalLoc.keterangan !== formDraft.keterangan) {
        updates.keterangan = formDraft.keterangan;
        newLogs.push({ user: currentUser.name, action: `Mengubah Keterangan dari "${originalLoc.keterangan || 'Kosong'}" menjadi "${formDraft.keterangan || 'Kosong'}"`, time: getFormattedTime() });
      }

      if (originalLoc.lokasi !== formDraft.lokasi) {
        updates.lokasi = formDraft.lokasi;
        newLogs.push({ user: currentUser.name, action: `Mengubah Nama Lokasi dari "${originalLoc.lokasi}" menjadi "${formDraft.lokasi}"`, time: getFormattedTime() });
      }
      
      if (originalLoc.gmapsLink !== formDraft.gmapsLink) {
        updates.gmapsLink = formDraft.gmapsLink;
        newLogs.push({ user: currentUser.name, action: `Memperbarui Link Google Maps`, time: getFormattedTime() });
      }

      if (JSON.stringify(originalLoc.chargers) !== JSON.stringify(formDraft.chargers)) {
        updates.chargers = formDraft.chargers;
        const oldStr = (originalLoc.chargers || []).map(c => `${c.jenis||'-'} ${c.brand||'-'} (${c.jumlah||0} Unit)`).join(', ') || 'Kosong';
        const newStr = (formDraft.chargers || []).map(c => `${c.jenis||'-'} ${c.brand||'-'} (${c.jumlah||0} Unit)`).join(', ') || 'Kosong';
        newLogs.push({ user: currentUser.name, action: `Mengubah daftar Charger dari "${oldStr}" menjadi "${newStr}"`, time: getFormattedTime() });
      }

      if (JSON.stringify(originalLoc.pics) !== JSON.stringify(formDraft.pics)) {
        updates.pics = formDraft.pics;
        const oldStr = (originalLoc.pics || []).join(', ') || 'Kosong';
        const newStr = (formDraft.pics || []).join(', ') || 'Kosong';
        newLogs.push({ user: currentUser.name, action: `Mengubah daftar tim PIC dari "${oldStr}" menjadi "${newStr}"`, time: getFormattedTime() });
      }

      if (JSON.stringify(originalLoc.dokumenChecklist) !== JSON.stringify(formDraft.dokumenChecklist)) {
        updates.dokumenChecklist = formDraft.dokumenChecklist;
        newLogs.push({ user: currentUser.name, action: `Memperbarui checklist Dokumen Teknis`, time: getFormattedTime() });
      }
      
      if (JSON.stringify(originalLoc.izinChecklist) !== JSON.stringify(formDraft.izinChecklist)) {
        updates.izinChecklist = formDraft.izinChecklist;
        newLogs.push({ user: currentUser.name, action: `Memperbarui checklist Perizinan`, time: getFormattedTime() });
      }

      const mediaStages = ['survey', 'teknis', 'pln', 'instalasi', 'testing'];
      mediaStages.forEach(stg => {
        const linkF = stg + 'Links';
        const foldF = stg + 'FolderLink';
        if (JSON.stringify(originalLoc[linkF]) !== JSON.stringify(formDraft[linkF])) {
          updates[linkF] = formDraft[linkF];
          newLogs.push({ user: currentUser.name, action: `Memperbarui lampiran foto/video ${STAGE_NAME_MAP[stg]}`, time: getFormattedTime() });
        }
        if (originalLoc[foldF] !== formDraft[foldF]) {
          updates[foldF] = formDraft[foldF];
          newLogs.push({ user: currentUser.name, action: `Memperbarui Link Folder GDrive ${STAGE_NAME_MAP[stg]}`, time: getFormattedTime() });
        }
      });

      const folderStages = ['vendor', 'sales', 'pks', 'operasional'];
      folderStages.forEach(stg => {
        const foldF = stg + 'FolderLink';
        if (originalLoc[foldF] !== formDraft[foldF]) {
          updates[foldF] = formDraft[foldF];
          newLogs.push({ user: currentUser.name, action: `Memperbarui Link Folder GDrive ${STAGE_NAME_MAP[stg]}`, time: getFormattedTime() });
        }
      });

      ['survey', 'teknis', 'dokumen', 'pln', 'izin', 'vendor', 'sales', 'pks', 'instalasi', 'testing', 'operasional'].forEach(stage => {
        if (originalLoc[stage] !== formDraft[stage]) {
          updates[stage] = formDraft[stage];
          newLogs.push({ user: currentUser.name, action: `Mengubah status ${STAGE_NAME_MAP[stage]} dari "${originalLoc[stage] || 'Kosong'}" menjadi "${formDraft[stage]}"`, time: getFormattedTime() });
        }
      });

      if (Object.keys(updates).length > 0) {
        updates.logs = [...(originalLoc.logs || []), ...newLogs];
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'locations', originalLoc.id.toString()), updates);
      }
    }
    
    setFormDraft(null);
  };

  const handlePrevMonth = () => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1));
  const handleNextMonth = () => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1));

  const handleExportExcel = () => {
    if (!currentUser) return;
    const timestamp = getFormattedTime();
    let tableHTML = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: 'Calibri', 'Arial', sans-serif; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 0.5pt solid #94a3b8; padding: 6px 8px; font-size: 10pt; vertical-align: middle; }
          th { background-color: #0f172a; color: #ffffff; font-weight: bold; text-align: center; font-size: 9pt; text-transform: uppercase; }
          .meta-header { border: none; font-size: 11pt; font-weight: bold; color: #475569; padding-bottom: 20px; text-align: left; }
          .center { text-align: center; }
          .left { text-align: left; }
          .bold { font-weight: bold; }
          .wrap { white-space: normal; word-wrap: break-word; }
        </style>
      </head>
      <body>
        <table>
          <tr><td colspan="20" class="meta-header">Laporan Status SPKLU | Downloaded by: ${currentUser.name} (${currentUser.email}) | ${timestamp}</td></tr>
          <tr>
            <th>NO</th><th>KATEGORI</th><th>LOKASI</th><th>LINK GMAPS</th><th>CHARGERS</th><th>PIC</th>
            <th>PROGRESS</th><th>EARLY SURVEY</th><th>SURVEY TEKNIS</th>
            <th>DOKUMEN TEKNIS</th><th>SURVEY PLN</th><th>PERIZINAN</th><th>PENAWARAN VENDOR</th>
            <th>SALES CALCULATOR</th><th>PKS</th><th>PROSES INSTALASI</th><th>TESTING & COMM</th><th>OPERASIONAL</th><th>STATUS AKHIR</th><th>KETERANGAN</th>
          </tr>
    `;

    sortedDashboardLocations.forEach((loc, index) => {
      const chargersText = (loc.chargers || []).map(c => `- ${c.jenis} ${c.brand} (${c.jumlah} Unit)`).join("<br>");
      const picText = (loc.pics || []).join("<br>");
      const progressText = `${calculateProgress(loc)}%`;
      const statusAkhirText = getStatusAkhir(calculateProgress(loc)).text;
      const keteranganText = (loc.keterangan || '').replace(/\n/g, '<br>');

      tableHTML += `
        <tr>
          <td class="center">${index + 1}</td>
          <td class="center">${loc.kategori || 'Umum'}</td>
          <td class="left bold">${loc.lokasi || ''}</td>
          <td class="left">${loc.gmapsLink ? `<a href="${loc.gmapsLink.startsWith('http') ? loc.gmapsLink : `https://${loc.gmapsLink}`}">${loc.gmapsLink}</a>` : ''}</td>
          <td class="left wrap">${chargersText}</td>
          <td class="center wrap">${picText}</td>
          <td class="center bold">${progressText}</td>
          <td class="center">${loc.survey || 'Belum'}</td>
          <td class="center">${loc.teknis || 'Belum'}</td>
          <td class="center">${loc.dokumen || 'Belum'}</td>
          <td class="center">${loc.pln || 'Belum'}</td>
          <td class="center">${loc.izin || 'Belum'}</td>
          <td class="center">${loc.vendor || 'Belum'}</td>
          <td class="center">${loc.sales || 'Belum'}</td>
          <td class="center">${loc.pks || 'Belum'}</td>
          <td class="center">${loc.instalasi || 'Belum'}</td>
          <td class="center">${loc.testing || 'Belum'}</td>
          <td class="center">${loc.operasional || 'Belum Beroperasi'}</td>
          <td class="center bold">${statusAkhirText}</td>
          <td class="left wrap">${keteranganText}</td>
        </tr>
      `;
    });
    tableHTML += `</table></body></html>`;

    const blob = new Blob([tableHTML], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Data_SPKLU_${timestamp.replace(/[:/, ]/g, "_")}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLocations = locations.filter(loc => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchLokasi = loc.lokasi?.toLowerCase().includes(query) || false;
      const matchPic = loc.pics?.some(pic => pic.toLowerCase().includes(query)) || false;
      if (!matchLokasi && !matchPic) return false;
    }
    if (activeFilterCount > 0) {
      if (filters.kategori && filters.kategori.length > 0) {
        if (!filters.kategori.includes(loc.kategori || 'Umum')) return false;
      }
      if (filters.brand.length > 0) {
        const locBrands = (loc.chargers || []).map(c => c.brand);
        const hasMatchingBrand = locBrands.some(b => filters.brand.includes(b));
        if (!hasMatchingBrand) return false;
      }
      if (filters.statusAkhir.length > 0) {
        const progress = calculateProgress(loc);
        const sAkhir = getStatusAkhir(progress).text;
        if (!filters.statusAkhir.includes(sAkhir)) return false;
      }
      const stages = ['survey', 'teknis', 'dokumen', 'pln', 'izin', 'vendor', 'sales', 'pks', 'instalasi', 'testing', 'operasional'];
      for (let stage of stages) {
        if (filters[stage] && filters[stage].length > 0) {
          const rawStatus = loc[stage] || (stage === 'operasional' ? 'Belum Beroperasi' : 'Belum');
          let checkVal = rawStatus;
          if (rawStatus.startsWith('Jadwal')) checkVal = 'Jadwal';
          if (rawStatus.startsWith('Selesai')) checkVal = 'Selesai';
          if (rawStatus.startsWith('Beroperasi')) checkVal = 'Beroperasi';
          if (!filters[stage].includes(checkVal)) return false;
        }
      }
    }
    return true;
  });

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const getSortedLocations = (locsArray) => {
    let sortableItems = [...locsArray];
    sortableItems.sort((a, b) => {
      const pinA = a.isPinned ? 1 : 0;
      const pinB = b.isPinned ? 1 : 0;
      if (pinA !== pinB) return pinB - pinA;

      if (sortConfig.key === 'lokasi') {
        const locA = (a.lokasi || '').toString().toLowerCase();
        const locB = (b.lokasi || '').toString().toLowerCase();
        const comparison = locA.localeCompare(locB);
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      } 
      if (sortConfig.key === 'jumlah') {
        const sumA = (a.chargers || []).reduce((sum, c) => sum + (parseInt(c.jumlah) || 0), 0);
        const sumB = (b.chargers || []).reduce((sum, c) => sum + (parseInt(c.jumlah) || 0), 0);
        return sortConfig.direction === 'asc' ? sumA - sumB : sumB - sumA;
      } 
      if (sortConfig.key === 'progress') {
        const progA = calculateProgress(a);
        const progB = calculateProgress(b);
        return sortConfig.direction === 'asc' ? progA - progB : progB - progA;
      }
      return 0;
    });
    return sortableItems;
  };

  const sortedDashboardLocations = getSortedLocations(filteredLocations);
  const totalPages = Math.ceil(sortedDashboardLocations.length / itemsPerPage) || 1;
  const currentLocs = sortedDashboardLocations.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const SortHeader = ({ label, sortKey, className = "" }) => {
    const isActive = sortConfig.key === sortKey;
    return (
      <th className={`py-2 px-2 md:py-4 md:px-4 cursor-pointer hover:bg-slate-200 transition-colors select-none group sticky top-0 bg-slate-50 ${className || 'z-20'}`} onClick={() => requestSort(sortKey)}>
        <div className="flex items-center gap-1">
          {label}
          <div className="flex items-center justify-center w-4 h-4">
            {isActive ? (
              sortConfig.direction === 'asc' ? <ArrowUp className="w-3.5 h-3.5 text-blue-600" /> : <ArrowDown className="w-3.5 h-3.5 text-blue-600" />
            ) : (
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </div>
        </div>
      </th>
    );
  };

  if (!isFirebaseLoaded) return <div className="flex h-screen bg-slate-900 items-center justify-center font-sans text-white">Memuat Database...</div>;

  if (!currentUser) {
    return (
      <div className="flex min-h-screen bg-slate-900 items-center justify-center font-sans p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 md:p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-wider text-green-500 mb-2">CAZ<span className="text-slate-900">TRACK</span></h1>
            <p className="text-slate-500 text-sm">Masuk ke Dashboard SPKLU</p>
          </div>
          {loginError && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium mb-6 text-center border border-red-100">{loginError}</div>}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input type="email" value={loginForm.email} onChange={e => setLoginForm({...loginForm, email: e.target.value})} className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input type="password" value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors mt-2 cursor-pointer">Masuk</button>
          </form>
        </div>
      </div>
    );
  }

  // Shared Edit User / Password Modal
  const editUserModalElement = editUserModal.isOpen && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-bold text-slate-800 mb-4">{currentUser.role === 'Admin' ? 'Edit Data Pengguna' : 'Ganti Password'}</h3>
        
        <form onSubmit={handleUpdateUser} className="space-y-4">
          {currentUser.role === 'Admin' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nama Lengkap</label>
                <input type="text" value={editUserModal.name} onChange={e => setEditUserModal({...editUserModal, name: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                <input type="email" value={editUserModal.email} onChange={e => setEditUserModal({...editUserModal, email: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Role</label>
                <select value={editUserModal.role} onChange={e => setEditUserModal({...editUserModal, role: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="Admin">Admin</option>
                  <option value="Editor">Editor</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
              
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-600 mb-2 border-b border-slate-100 pb-1">Hak Akses Modul</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={editUserModal.accessProject ?? true} onChange={e => setEditUserModal({...editUserModal, accessProject: e.target.checked})} className="accent-blue-600 w-3.5 h-3.5" />
                    Project Mgt
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={editUserModal.accessMaintenance ?? true} onChange={e => setEditUserModal({...editUserModal, accessMaintenance: e.target.checked})} className="accent-blue-600 w-3.5 h-3.5" />
                    Maintenance
                  </label>
                </div>
              </div>
            </>
          )}
          
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              {currentUser.role === 'Admin' ? 'Password Baru (Kosongkan jika tidak diubah)' : 'Password Baru'}
            </label>
            <input 
              type="password" 
              value={editUserModal.newPassword} 
              onChange={e => setEditUserModal({...editUserModal, newPassword: e.target.value})} 
              className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              placeholder="Masukkan password baru..." 
              required={currentUser.role !== 'Admin'} 
            />
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setEditUserModal({ isOpen: false, id: null, name: '', email: '', role: '', newPassword: '', accessProject: true, accessMaintenance: true })} className="px-4 py-2 text-slate-500 font-medium hover:bg-slate-100 rounded-lg cursor-pointer">Batal</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 cursor-pointer">Simpan Perubahan</button>
          </div>
        </form>
      </div>
    </div>
  );

  // --- HALAMAN PILIH RUANG KERJA (muncul hanya jika punya 2 akses atau belum punya akses sama sekali) ---
  if (selectedWorkspace === null && (canSwitchWorkspace || (!hasProjectAccess && !hasMaintenanceAccess))) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative">
        {editUserModalElement}

        {/* Top Dark Header Bar */}
        <header className="bg-[#111827] text-white shadow-lg px-4 sm:px-8 py-4 shrink-0">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <h1 className="text-xl sm:text-2xl font-bold tracking-wider text-green-400">CAZ<span className="text-white">TRACK</span></h1>
            <div className="flex items-center gap-3 sm:gap-5">
              {currentUser.role === 'Admin' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleSelectWorkspace('system')}
                    className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-xs sm:text-sm font-medium cursor-pointer"
                    title="Pengaturan Sistem"
                  >
                    <Settings className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline">Pengaturan</span>
                  </button>
                  <div className="hidden sm:block h-6 w-px bg-slate-700"></div>
                </>
              )}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm shrink-0">
                  {currentUser?.name.charAt(0)}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-sm font-semibold text-white truncate max-w-[140px]">{currentUser?.name}</p>
                  <p className="text-[11px] text-slate-400">{currentUser?.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditUserModal({ isOpen: true, id: currentUser.id, name: currentUser.name, email: currentUser.email, role: currentUser.role, newPassword: '', accessProject: currentUser.accessProject ?? true, accessMaintenance: currentUser.accessMaintenance ?? true })}
                  className="text-slate-400 hover:text-blue-400 transition-colors p-1 cursor-pointer"
                  title={currentUser.role === 'Admin' ? 'Edit Profil' : 'Ganti Password'}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="h-6 w-px bg-slate-700"></div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 sm:gap-2 text-red-400 hover:text-red-300 transition-colors text-xs sm:text-sm font-medium cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Selector Area */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-14">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">Pilih Ruang Kerja</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">Silakan pilih modul yang ingin Anda akses.</p>
          </div>

          {canSwitchWorkspace ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 w-full max-w-4xl">
              {/* Card 1: Project Management */}
              <button
                type="button"
                onClick={() => handleSelectWorkspace('project')}
                className="group relative bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-6 text-center flex flex-col items-center cursor-pointer overflow-hidden transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/15 hover:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 active:scale-[0.985]"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-blue-600 to-sky-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="w-full h-48 sm:h-56 rounded-xl bg-gradient-to-br from-blue-50 via-sky-50/70 to-indigo-50/60 flex items-center justify-center overflow-hidden p-4 transition-colors duration-300 group-hover:from-blue-50 group-hover:to-blue-100/80">
                  <ProjectIllustration />
                </div>
                <h3 className="mt-6 text-xl sm:text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-300">
                  Project Management
                </h3>
                <p className="mt-2 pb-2 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xs">
                  Pantau progres deployment, perizinan, dan instalasi titik SPKLU.
                </p>
              </button>

              {/* Card 2: Maintenance Management */}
              <button
                type="button"
                onClick={() => handleSelectWorkspace('maintenance')}
                className="group relative bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-6 text-center flex flex-col items-center cursor-pointer overflow-hidden transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/15 hover:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 active:scale-[0.985]"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="w-full h-48 sm:h-56 rounded-xl bg-gradient-to-br from-emerald-50 via-green-50/70 to-teal-50/60 flex items-center justify-center overflow-hidden p-4 transition-colors duration-300 group-hover:from-emerald-50 group-hover:to-emerald-100/80">
                  <MaintenanceIllustration />
                </div>
                <h3 className="mt-6 text-xl sm:text-2xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors duration-300">
                  Maintenance Management
                </h3>
                <p className="mt-2 pb-2 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xs">
                  Kelola jadwal perawatan, tiket gangguan, inspeksi, dan stok sparepart.
                </p>
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-md text-center">
              <Lock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">Belum Ada Akses Modul</h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Akun Anda belum diberi akses ke Project Management maupun Maintenance Management. Silakan hubungi Admin.
              </p>
            </div>
          )}
        </main>

        <footer className="py-5 text-center text-xs text-slate-400 shrink-0">
          CAZTRACK • Sistem Monitoring SPKLU
        </footer>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity, section: 'PROJECT MANAGEMENT', module: 'project' },
    { id: 'update', label: 'Update Progress', icon: Home, allowedRoles: ['Admin', 'Editor'], module: 'project' },
    { id: 'calendar', label: 'Kalender', icon: Calendar, module: 'project' },
    { id: 'maintenance-overview', label: 'Maintenance Overview', icon: Activity, section: 'MAINTENANCE MANAGEMENT', module: 'maintenance' },
    { id: 'maintenance-sparepart', label: 'Sparepart Management', icon: PackageIcon, module: 'maintenance' },
    { id: 'maintenance-reports', label: 'Maintenance Reports', icon: BarChart3, module: 'maintenance' },
    { id: 'settings', label: 'Pengaturan', icon: Settings, allowedRoles: ['Admin'], section: 'SYSTEM', module: 'system' },
  ];

  const visibleNavItems = navItems.filter(i => {
    if (i.allowedRoles && !i.allowedRoles.includes(currentUser.role)) return false;
    if (selectedWorkspace === 'project') {
      if (i.module === 'maintenance') return false;
      if (i.module === 'project' && !hasProjectAccess) return false;
    } else if (selectedWorkspace === 'maintenance') {
      if (i.module === 'project') return false;
      if (i.module === 'maintenance' && !hasMaintenanceAccess) return false;
    } else if (selectedWorkspace === 'system') {
      if (i.module !== 'system') return false;
    } else {
      return false;
    }
    return true;
  });

  const maintenanceNavGroups = [
    {
      id: 'operations',
      label: 'Work Management',
      icon: ClipboardList,
      items: [
        { id: 'maintenance-pm', label: 'Preventive Maintenance', icon: CalendarCheck },
        { id: 'maintenance-corrective', label: 'Corrective Maintenance', icon: AlertTriangle },
        { id: 'maintenance-inspection', label: 'Inspection & Checklist', icon: ClipboardCheck },
        { id: 'maintenance-schedule', label: 'Maintenance Schedule', icon: CalendarDays },
      ],
    },
    {
      id: 'master',
      label: 'Master',
      icon: Database,
      items: [
        { id: 'maintenance-charger', label: 'Charger', icon: Zap },
        { id: 'maintenance-history', label: 'Charger History', icon: HistoryIcon },
        { id: 'maintenance-technician', label: 'Technician', icon: Users },
      ],
    },
  ];

  const totalTitik = filteredLocations.length;
  const selesai = filteredLocations.filter(l => calculateProgress(l) === 100).length;
  const proses = filteredLocations.filter(l => calculateProgress(l) > 0 && calculateProgress(l) < 100).length;
  const menunggu = filteredLocations.filter(l => calculateProgress(l) === 0).length;

  return (
    <div className="flex min-h-screen lg:h-[100dvh] bg-slate-50 font-sans text-sm relative lg:overflow-hidden">
      
      {/* OVERLAY SIDEBAR MOBILE */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* FILTER MODAL */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
           <div className="bg-slate-50 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
              <div className="p-4 md:p-5 border-b border-slate-200 flex justify-between items-center bg-white shrink-0">
                <div>
                  <h3 className="text-base md:text-lg font-bold text-slate-800 flex items-center gap-2"><FilterIcon className="w-4 md:w-5 h-4 md:h-5 text-blue-500"/> Filter Data Dashboard</h3>
                  <p className="text-[10px] md:text-xs text-slate-500 mt-1">Pilih kriteria untuk memfilter tabel lokasi secara detail.</p>
                </div>
                <button onClick={() => setIsFilterModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-4 md:p-6 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                   {FILTER_SECTIONS.map(section => (
                     <div key={section.id} className="bg-white p-3 md:p-4 rounded-xl border border-slate-200 shadow-sm">
                       <h4 className="text-[10px] md:text-[11px] font-bold text-slate-800 mb-3 uppercase tracking-wider border-b border-slate-100 pb-2">{section.title}</h4>
                       <div className="flex flex-col gap-2.5">
                         {section.options.map(opt => {
                            const isChecked = filters[section.id].includes(opt);
                            return (
                              <label key={opt} className="flex items-start gap-2 cursor-pointer hover:text-blue-600 transition-colors group">
                                <input 
                                  type="checkbox" 
                                  checked={isChecked}
                                  onChange={(e) => {
                                    setFilters(prev => {
                                      const current = prev[section.id];
                                      if (e.target.checked) return { ...prev, [section.id]: [...current, opt] };
                                      return { ...prev, [section.id]: current.filter(v => v !== opt) };
                                    })
                                  }}
                                  className="accent-blue-600 w-4 h-4 cursor-pointer shrink-0"
                                />
                                <span className={`text-[11px] md:text-xs whitespace-normal leading-tight ${isChecked ? 'font-bold text-blue-700' : 'font-medium text-slate-600 group-hover:text-blue-600'} transition-colors`}>{opt}</span>
                              </label>
                            )
                         })}
                       </div>
                     </div>
                   ))}
                </div>
              </div>

              <div className="p-4 border-t border-slate-200 flex justify-between items-center bg-white shadow-[0_-5px_15px_-5px_rgba(0,0,0,0.05)] shrink-0">
                <button onClick={() => setFilters(INITIAL_FILTERS)} className="px-4 md:px-5 py-2 md:py-2.5 text-red-500 font-bold hover:bg-red-50 rounded-lg transition-colors text-xs md:text-sm">
                  Reset Semua
                </button>
                <button onClick={() => setIsFilterModalOpen(false)} className="px-4 md:px-6 py-2 md:py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors text-xs md:text-sm">
                  Terapkan Filter
                </button>
              </div>
           </div>
        </div>
      )}

      {/* EDIT USER / PASSWORD MODAL */}
      {editUserModalElement}

      {/* HISTORY MODAL */}
      {historyModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 md:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-base md:text-lg font-bold text-slate-800">History Perubahan</h3>
                <p className="text-[10px] md:text-xs text-slate-500 mt-1">Audit Trail untuk lokasi: <span className="font-bold text-blue-600">{historyModal.location?.lokasi}</span></p>
              </div>
              <button onClick={() => setHistoryModal({ isOpen: false, location: null })} className="p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 md:p-5 overflow-y-auto flex-1 space-y-3">
              {historyModal.location?.logs && historyModal.location.logs.length > 0 ? (
                [...historyModal.location.logs].reverse().map((log, idx) => (
                  <div key={idx} className="flex gap-3 md:gap-4 p-3 bg-slate-50 border border-slate-100 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                      {log.user?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">{log.user}</p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{log.action}</p>
                      <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1"><Clock className="w-3 h-3" /> {log.time}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500 text-sm">Belum ada catatan aktivitas untuk lokasi ini.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR DENGAN KONDISI MOBILE RESPONSIVE */}
      <aside className={`fixed inset-y-0 left-0 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition-transform duration-300 w-64 bg-[#111827] text-white flex flex-col shadow-xl z-50 shrink-0 overflow-y-auto overflow-x-hidden`}>
        <div className="p-6 mb-4 flex justify-between items-center shrink-0">
          {canSwitchWorkspace || selectedWorkspace === 'system' ? (
            <button
              type="button"
              onClick={handleBackToWorkspaceSelector}
              className="text-2xl font-bold tracking-wider text-green-400 hover:opacity-85 transition-opacity cursor-pointer"
              title="Kembali ke Pilih Ruang Kerja"
            >
              CAZ<span className="text-white">TRACK</span>
            </button>
          ) : (
            <h1 className="text-2xl font-bold tracking-wider text-green-400">CAZ<span className="text-white">TRACK</span></h1>
          )}
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          {visibleNavItems.map((item) => (
            <React.Fragment key={item.id}>
              {item.section && <p className="px-4 pt-4 pb-1 text-[9px] font-bold tracking-[0.16em] text-slate-500">{item.section}</p>}
              <button onClick={() => { setActiveTab(item.id); setFormDraft(null); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-left cursor-pointer ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <item.icon className="w-5 h-5 shrink-0" /> <span className="font-medium text-xs md:text-sm text-left truncate">{item.id === 'maintenance-reports' ? 'Maintenance Reports' : item.label}</span>
              </button>
              {item.id === 'maintenance-overview' && maintenanceNavGroups.map((group) => {
                const GroupIcon = group.icon;
                const isExpanded = expandedMaintenanceGroups.includes(group.id) || group.items.some(child => child.id === activeTab);
                return (
                  <div key={group.id} className="mt-1">
                    <button
                      onClick={() => setExpandedMaintenanceGroups(old => old.includes(group.id) ? old.filter(id => id !== group.id) : [...old, group.id])}
                      aria-expanded={isExpanded}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                    >
                      <GroupIcon className="w-5 h-5 shrink-0 text-slate-400" />
                      <span className="flex-1 text-xs font-semibold">{group.label}</span>
                      <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </button>
                    {isExpanded && (
                      <div className="ml-5 border-l border-slate-700 pl-2 py-1 space-y-1">
                        {group.items.map(child => (
                          <button
                            key={child.id}
                            onClick={() => { setActiveTab(child.id); setFormDraft(null); setIsMobileMenuOpen(false); }}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${activeTab === child.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                          >
                            <child.icon className="w-4 h-4 shrink-0" />
                            <span className="text-[11px] font-medium">{child.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 shrink-0 bg-[#111827] sticky bottom-0 space-y-1">
          <div className="flex items-center justify-between gap-3 mb-3 px-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold">{currentUser?.name.charAt(0)}</div>
              <div className="text-left">
                <p className="text-sm font-semibold truncate max-w-[100px]">{currentUser?.name}</p>
                <p className="text-xs text-slate-400">{currentUser?.role}</p>
              </div>
            </div>
            <button 
              onClick={() => setEditUserModal({ isOpen: true, id: currentUser.id, name: currentUser.name, email: currentUser.email, role: currentUser.role, newPassword: '', accessProject: currentUser.accessProject ?? true, accessMaintenance: currentUser.accessMaintenance ?? true })} 
              className="text-slate-400 hover:text-blue-400 transition-colors p-1 cursor-pointer" 
              title={currentUser.role === 'Admin' ? 'Edit Profile' : 'Ganti Password'}
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          {(canSwitchWorkspace || selectedWorkspace === 'system') && (
            <button
              type="button"
              onClick={handleBackToWorkspaceSelector}
              className="w-full flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4 shrink-0" /> Ganti Ruang Kerja
            </button>
          )}
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"><LogOut className="w-4 h-4 shrink-0" /> Keluar</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-h-screen lg:h-[100dvh] lg:overflow-hidden relative z-10 bg-slate-50 w-full min-w-0">
        
        {activeTab.startsWith('maintenance-') || activeTab.startsWith('master-') ? (
          <div className="flex flex-col flex-1 lg:min-h-0 overflow-hidden">
            <div className="lg:hidden flex items-center gap-3 p-4 pb-0 shrink-0">
              <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 shrink-0">
                <Menu className="w-5 h-5" />
              </button>
              <span className="font-bold text-slate-800 text-base truncate">Maintenance Management</span>
            </div>
            <MaintenanceModule activeTab={activeTab} db={db} appId={appId} firebaseApp={app} currentUser={currentUser} locations={locations} />
          </div>
        ) : (
          <div className="flex flex-col flex-1 lg:min-h-0 p-4 lg:p-8 lg:overflow-hidden">
            
            {/* HEADER DASHBOARD RESPONSIVE */}
            <div className="flex flex-col lg:flex-row lg:justify-between items-start lg:items-center gap-4 mb-5 lg:mb-8 shrink-0 w-full">
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 bg-white text-slate-600 rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 shrink-0">
                  <Menu className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xl lg:text-3xl font-bold text-slate-800 leading-tight">
                    {activeTab === 'dashboard' ? 'Dashboard Project SPKLU' : activeTab === 'update' ? 'Update Progress SPKLU' : activeTab === 'calendar' ? 'Kalender Penjadwalan' : 'Pengaturan Sistem'}
                  </h2>
                  <p className="text-xs lg:text-sm text-slate-500 mt-1 hidden sm:block">
                    {activeTab === 'settings' ? 'Kelola pengguna, role, dan hak akses modul CAZTRACK.' : 'Pantau progres deployment titik charging station.'}
                  </p>
                </div>
              </div>
              
              {activeTab !== 'settings' && !formDraft && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                  <div className="relative w-full sm:w-auto">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari lokasi atau PIC..." 
                      className="pl-10 pr-4 py-2 md:py-2.5 bg-white border border-slate-200 rounded-full w-full lg:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-sm"
                    />
                  </div>
                  
                  {activeTab === 'dashboard' && (
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button onClick={() => setIsFilterModalOpen(true)} className="flex-1 sm:flex-none justify-center items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 bg-white border border-slate-200 rounded-full text-slate-600 font-bold hover:bg-slate-50 transition-colors shadow-sm flex text-xs md:text-sm cursor-pointer">
                        <FilterIcon className="w-4 h-4" /> Filter
                        {activeFilterCount > 0 && <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full ml-1">{activeFilterCount}</span>}
                      </button>
                      <button onClick={handleExportExcel} className="flex-1 sm:flex-none justify-center items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 bg-green-50 border border-green-200 rounded-full text-green-700 font-bold hover:bg-green-100 transition-colors shadow-sm flex text-xs md:text-sm cursor-pointer">
                        <Download className="w-4 h-4" /> Export
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {activeTab === 'dashboard' && (
              <div className="flex flex-col flex-1 lg:min-h-0">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-5 lg:mb-8 shrink-0">
                  <div className="bg-white p-3.5 md:p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] md:text-sm font-medium text-slate-500 mb-1">Total Titik</p><p className="text-xl md:text-3xl font-bold text-slate-800">{totalTitik}</p></div><div className="w-9 h-9 md:w-12 md:h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-600 shrink-0"><Home className="w-4 h-4 md:w-5 md:h-5" /></div></div>
                  <div className="bg-white p-3.5 md:p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] md:text-sm font-medium text-slate-500 mb-1">Beroperasi</p><p className="text-xl md:text-3xl font-bold text-green-600">{selesai}</p></div><div className="w-9 h-9 md:w-12 md:h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600 shrink-0"><Activity className="w-4 h-4 md:w-5 md:h-5" /></div></div>
                  <div className="bg-white p-3.5 md:p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] md:text-sm font-medium text-slate-500 mb-1">Proses</p><p className="text-xl md:text-3xl font-bold text-amber-500">{proses}</p></div><div className="w-9 h-9 md:w-12 md:h-12 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 shrink-0"><Activity className="w-4 h-4 md:w-5 md:h-5" /></div></div>
                  <div className="bg-white p-3.5 md:p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] md:text-sm font-medium text-slate-500 mb-1">Menunggu</p><p className="text-xl md:text-3xl font-bold text-slate-600">{menunggu}</p></div><div className="w-9 h-9 md:w-12 md:h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 shrink-0"><Search className="w-4 h-4 md:w-5 md:h-5" /></div></div>
                </div>

                {/* TABLE CONTAINER */}
                <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex-1 relative w-full min-h-[450px] lg:min-h-0">
                  <div className="overflow-auto flex-1 relative w-full">
                    <table className="w-max min-w-full text-[10px] md:text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="py-2 px-2 md:py-4 md:px-3 sticky left-0 top-0 z-50 bg-slate-50 w-[36px] md:w-[44px] min-w-[36px] md:min-w-[44px] max-w-[36px] md:max-w-[44px] text-center"></th>
                          <SortHeader label="NO" sortKey="no" className="sticky left-[36px] md:left-[44px] z-50 w-[40px] md:w-[60px] min-w-[40px] md:min-w-[60px] max-w-[40px] md:max-w-[60px]" />
                          <SortHeader label="LOKASI" sortKey="lokasi" className="sticky left-[76px] md:left-[104px] z-50 min-w-[140px] max-w-[140px] md:min-w-[250px] md:max-w-[250px] shadow-[8px_0_10px_-5px_rgba(0,0,0,0.05)] border-r border-slate-100" />
                          
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">KATEGORI</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">JENIS CHARGER</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">BRAND</th>
                          <SortHeader label="JUMLAH" sortKey="jumlah" className="sticky top-0 bg-slate-50 z-20" />
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">PIC</th>
                          <SortHeader label="PROGRESS" sortKey="progress" className="sticky top-0 bg-slate-50 z-20 min-w-[120px]" />
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">EARLY SURVEY</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">SURVEY TEKNIS</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">DOKUMEN TEKNIS</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">SURVEY PLN</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">PERIZINAN</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">PENAWARAN VENDOR</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">SALES CALCULATOR</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">PKS</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">PROSES INSTALASI</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">TESTING & COMM.</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">OPERASIONAL</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20 min-w-[100px]">STATUS AKHIR</th>
                          <th className="py-2 px-2 md:py-4 md:px-4 sticky top-0 bg-slate-50 z-20">KETERANGAN</th>
                          
                          <th className="py-2 px-2 md:py-4 md:px-4 text-center lg:sticky lg:right-0 top-0 bg-slate-50 border-l border-slate-100 shadow-[-8px_0_10px_-5px_rgba(0,0,0,0.05)] z-30 lg:z-50">HISTORY</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentLocs.map((item, index) => {
                          const progress = calculateProgress(item);
                          const statusAkhir = getStatusAkhir(progress);
                          const rowNumber = (currentPage - 1) * itemsPerPage + index + 1;
                          
                          return (
                          <tr key={item.id} className="hover:bg-slate-50/50 group">
                            <td className="py-2 px-2 md:py-4 md:px-3 align-top text-center sticky left-0 z-40 bg-white group-hover:bg-slate-50 w-[36px] md:w-[44px] min-w-[36px] md:min-w-[44px] max-w-[36px] md:max-w-[44px]">
                              {canPinLocations ? (
                                <button
                                  onClick={() => handleTogglePin(item)}
                                  className="p-0.5 text-yellow-400 hover:scale-110 transition-transform cursor-pointer"
                                  title={item.isPinned ? 'Unpin lokasi' : 'Pin lokasi ke atas'}
                                >
                                  <Star filled={item.isPinned} className="w-4 h-4" />
                                </button>
                              ) : (
                                <span
                                  className="inline-block p-0.5 text-yellow-400 cursor-default"
                                  title={item.isPinned ? 'Lokasi di-pin' : 'Hanya Admin & Editor yang dapat mengubah pin'}
                                >
                                  <Star filled={item.isPinned} className="w-4 h-4" />
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-2 md:py-4 md:px-4 text-slate-400 align-top font-bold sticky left-[36px] md:left-[44px] z-40 bg-white group-hover:bg-slate-50 w-[40px] md:w-[60px] min-w-[40px] md:min-w-[60px] max-w-[40px] md:max-w-[60px]">{rowNumber}</td>
                            <td className="py-2 px-2 md:py-4 md:px-4 font-bold text-slate-800 align-top sticky left-[76px] md:left-[104px] z-40 bg-white group-hover:bg-slate-50 min-w-[140px] max-w-[140px] md:min-w-[250px] md:max-w-[250px] shadow-[8px_0_10px_-5px_rgba(0,0,0,0.05)] border-r border-slate-100">
                              {item.gmapsLink ? (
                                <a href={item.gmapsLink.startsWith('http') ? item.gmapsLink : `https://${item.gmapsLink}`} target="_blank" rel="noreferrer" className="flex items-start gap-1.5 hover:text-blue-600 transition-colors group/link">
                                  <span className="group-hover/link:underline">{item.lokasi}</span>
                                  <ExternalLink className="w-3 h-3 md:w-3.5 md:h-3.5 text-slate-400 group-hover/link:text-blue-500 mt-0.5 shrink-0 hidden sm:block" />
                                </a>
                              ) : (
                                item.lokasi
                              )}
                            </td>
                            <td className="py-2 px-2 md:py-4 md:px-4 align-top">
                              <span className={`px-2 py-1 rounded text-[9px] md:text-[10px] font-bold ${item.kategori === 'Umum' ? 'bg-blue-100 text-blue-600' : item.kategori === 'SPBU' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                {item.kategori || 'Umum'}
                              </span>
                            </td>
                            <td className="py-2 px-2 md:py-4 md:px-4 space-y-1 align-top">{item.chargers?.map((c, i) => <span key={i} className="block px-2 py-1 bg-slate-100 rounded text-slate-600 border border-slate-200 w-fit whitespace-nowrap">{c.jenis}</span>)}</td>
                            <td className="py-2 px-2 md:py-4 md:px-4 space-y-2 font-semibold align-top">{item.chargers?.map((c, i) => <span key={i} className="block whitespace-nowrap">{c.brand}</span>)}</td>
                            <td className="py-2 px-2 md:py-4 md:px-4 space-y-2 text-slate-500 align-top">{item.chargers?.map((c, i) => <span key={i} className="block whitespace-nowrap">{c.jumlah} Unit</span>)}</td>
                            <td className="py-2 px-2 md:py-4 md:px-4 space-y-1 align-top">
                              {item.pics?.map((p, i) => (
                                <div key={i} className="flex items-center gap-1 md:gap-2"><span className="w-4 h-4 md:w-5 md:h-5 rounded-full bg-slate-200 flex items-center justify-center text-[9px] md:text-[10px] font-bold text-slate-500">{p.charAt(0)}</span><span className="text-slate-600 whitespace-nowrap">{p}</span></div>
                              ))}
                            </td>
                            <td className="py-2 px-2 md:py-4 md:px-4 align-top"><div className="flex items-center gap-2"><div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${progress}%` }}></div></div><span className="font-bold text-slate-700">{progress}%</span></div></td>
                            
                            {['survey', 'teknis', 'dokumen', 'pln', 'izin', 'vendor', 'sales', 'pks', 'instalasi', 'testing', 'operasional'].map(stage => (
                               <td key={stage} className="py-2 px-2 md:py-4 md:px-4 align-top min-w-[120px] md:min-w-[140px] relative hover:z-30">
                                 {stage === 'dokumen' || stage === 'izin' ? (
                                   <ChecklistBadge status={item[stage]} checklist={stage === 'dokumen' ? item.dokumenChecklist : item.izinChecklist} type={stage} />
                                 ) : ['survey', 'teknis', 'pln', 'instalasi', 'testing'].includes(stage) ? (
                                   <MediaBadge status={item[stage]} links={item[`${stage}Links`]} folderLink={item[`${stage}FolderLink`]} title={STAGE_NAME_MAP[stage]} />
                                 ) : ['vendor', 'sales', 'pks', 'operasional'].includes(stage) ? (
                                   <FolderBadge status={item[stage]} folderLink={item[`${stage}FolderLink`]} />
                                 ) : (
                                   <StatusBadge status={item[stage]} />
                                 )}
                               </td>
                            ))}

                            <td className="py-2 px-2 md:py-4 md:px-4 align-top"><div className={`flex items-center gap-1.5 md:gap-2 font-bold ${statusAkhir.color}`}><span className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${statusAkhir.dot} shrink-0`}></span> <span className="whitespace-nowrap">{statusAkhir.text}</span></div></td>
                            <td className="py-2 px-2 md:py-4 md:px-4 text-slate-500 min-w-[150px] md:min-w-[200px] max-w-[250px] align-top"><p className="whitespace-normal break-words">{item.keterangan}</p></td>
                            
                            <td className="py-2 px-2 md:py-4 md:px-4 text-center lg:sticky lg:right-0 z-20 lg:z-40 bg-white group-hover:bg-slate-50 border-l border-slate-100 shadow-[-8px_0_10px_-5px_rgba(0,0,0,0.05)] transition-colors align-top">
                               <button onClick={() => setHistoryModal({ isOpen: true, location: item })} className="p-1.5 md:p-2 text-blue-500 hover:bg-blue-100 rounded-full transition-colors mt-0.5 md:mt-1 cursor-pointer" title="Lihat History Audit Trail">
                                 <Info className="w-4 h-4 md:w-5 md:h-5" />
                               </button>
                            </td>
                          </tr>
                        )})}
                        {filteredLocations.length === 0 && (
                          <tr><td colSpan="23" className="py-12 text-center text-slate-500 font-medium">Pencarian atau Filter tidak menemukan hasil bray.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  {filteredLocations.length > 0 && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3 bg-white border-t border-slate-100 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-wider">Tampilkan</span>
                        <select 
                          value={itemsPerPage} 
                          onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                          }}
                          className="py-1 px-2 text-[10px] md:text-xs border border-slate-200 rounded outline-none focus:border-blue-500 bg-slate-50 text-slate-600 font-bold cursor-pointer"
                        >
                          <option value={10}>10</option>
                          <option value={25}>25</option>
                          <option value={50}>50</option>
                          <option value={75}>75</option>
                          <option value={100}>100</option>
                        </select>
                        <span className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-wider hidden sm:inline">Data</span>
                      </div>
                      
                      <span className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-wider text-center">
                        Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, sortedDashboardLocations.length)} dari {sortedDashboardLocations.length}
                      </span>
                      
                      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                        <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1} className="p-1 md:p-1.5 text-slate-400 hover:text-blue-600 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors cursor-pointer">
                          <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                        <div className="flex items-center px-1 gap-1">
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button 
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`w-6 h-6 md:w-8 md:h-8 rounded-md text-[10px] md:text-xs font-bold transition-colors cursor-pointer ${currentPage === page ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-blue-100'}`}
                            >
                              {page}
                            </button>
                          ))}
                        </div>
                        <button onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages} className="p-1 md:p-1.5 text-slate-400 hover:text-blue-600 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors cursor-pointer">
                          <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'update' && (
               <div className="flex flex-col flex-1 lg:min-h-0">
                 
                 {!formDraft && (
                   <>
                     <div className="flex justify-end mb-4 shrink-0">
                       <button onClick={handleOpenAddForm} className="flex w-full sm:w-auto justify-center items-center gap-2 px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-sm transition-colors text-sm cursor-pointer">
                         <Plus className="w-4 h-4" /> Tambah Lokasi
                       </button>
                     </div>

                     <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex-1 relative min-h-[450px] lg:min-h-0">
                       <div className="overflow-auto flex-1 relative w-full">
                         <table className="w-max min-w-full text-[10px] md:text-xs text-left">
                           <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                             <tr>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 left-0 z-50 bg-slate-50 border-b border-slate-100 w-[36px] md:w-[44px] min-w-[36px] md:min-w-[44px] max-w-[36px] md:max-w-[44px] text-center"></th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 left-[36px] md:left-[44px] z-50 bg-slate-50 border-b border-slate-100 w-[40px] md:w-[60px] min-w-[40px] md:min-w-[60px] max-w-[40px] md:max-w-[60px]">NO</th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 left-[76px] md:left-[104px] z-50 bg-slate-50 border-b border-r border-slate-100 min-w-[140px] max-w-[140px] md:min-w-[250px] md:max-w-[250px] shadow-[8px_0_10px_-5px_rgba(0,0,0,0.05)]">LOKASI</th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 bg-slate-50 z-20 border-b border-slate-100">KATEGORI</th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 bg-slate-50 z-20 border-b border-slate-100 min-w-[150px] md:min-w-[200px]">LINK GMAPS</th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 bg-slate-50 z-20 border-b border-slate-100 min-w-[200px] md:min-w-[300px]">CHARGERS (JENIS, BRAND, QTY)</th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 bg-slate-50 z-20 border-b border-slate-100 min-w-[140px] md:min-w-[180px]">PIC</th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 bg-slate-50 z-20 border-b border-slate-100 min-w-[120px]">PROGRESS</th>
                               <th className="py-2 px-2 md:py-3 md:px-3 sticky top-0 bg-slate-50 z-20 border-b border-slate-100 min-w-[150px] md:min-w-[200px]">KETERANGAN</th>
                               
                               <th className="py-2 px-2 md:py-3 md:px-3 text-center lg:sticky lg:right-0 top-0 bg-slate-50 z-30 lg:z-50 border-b border-l border-slate-200 shadow-[-8px_0_10px_-5px_rgba(0,0,0,0.05)]">AKSI EDIT</th>
                             </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-100">
                             {currentLocs.map((item, index) => {
                               const progress = calculateProgress(item);
                               const rowNumber = (currentPage - 1) * itemsPerPage + index + 1;
                               
                               return (
                               <tr key={item.id} className="group hover:bg-slate-50 align-top">
                                 <td className="py-2 px-2 md:py-3 md:px-3 align-top text-center sticky left-0 z-40 bg-white group-hover:bg-slate-50 w-[36px] md:w-[44px] min-w-[36px] md:min-w-[44px] max-w-[36px] md:max-w-[44px]">
                                   {canPinLocations ? (
                                     <button
                                       onClick={() => handleTogglePin(item)}
                                       className="p-0.5 text-yellow-400 hover:scale-110 transition-transform cursor-pointer"
                                       title={item.isPinned ? 'Unpin lokasi' : 'Pin lokasi ke atas'}
                                     >
                                       <Star filled={item.isPinned} className="w-4 h-4" />
                                     </button>
                                   ) : (
                                     <span
                                       className="inline-block p-0.5 text-yellow-400 cursor-default"
                                       title={item.isPinned ? 'Lokasi di-pin' : 'Hanya Admin & Editor yang dapat mengubah pin'}
                                     >
                                       <Star filled={item.isPinned} className="w-4 h-4" />
                                     </span>
                                   )}
                                 </td>
                                 <td className="py-2 px-2 md:py-3 md:px-3 text-slate-400 align-top font-bold sticky left-[36px] md:left-[44px] z-40 bg-white group-hover:bg-slate-50 w-[40px] md:w-[60px] min-w-[40px] md:min-w-[60px] max-w-[40px] md:max-w-[60px]">{rowNumber}</td>
                                 <td className="py-2 px-2 md:py-3 md:px-3 align-top font-bold text-slate-800 sticky left-[76px] md:left-[104px] z-40 bg-white group-hover:bg-slate-50 min-w-[140px] max-w-[140px] md:min-w-[250px] md:max-w-[250px] shadow-[8px_0_10px_-5px_rgba(0,0,0,0.05)] border-r border-slate-100">{item.lokasi}</td>
                                 <td className="py-2 px-2 md:py-3 md:px-3 align-top">
                                   <span className={`px-2 py-1 rounded text-[9px] md:text-[10px] font-bold ${item.kategori === 'Umum' ? 'bg-blue-100 text-blue-600' : item.kategori === 'SPBU' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                     {item.kategori || 'Umum'}
                                   </span>
                                 </td>
                                 <td className="py-2 px-2 md:py-3 md:px-3">
                                    {item.gmapsLink ? <a href={item.gmapsLink.startsWith('http') ? item.gmapsLink : `https://${item.gmapsLink}`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline break-all text-[9px] md:text-[11px] line-clamp-2 mt-1">{item.gmapsLink}</a> : <span className="italic text-slate-400 mt-1 block">Kosong</span>}
                                 </td>
                                 <td className="py-2 px-2 md:py-3 md:px-3">
                                    <div className="space-y-1">
                                       {(item.chargers || []).map((c, i) => <span key={i} className="block px-2 py-1 bg-slate-100 rounded text-slate-600 border border-slate-200 w-fit">{c.jenis} | {c.brand} | {c.jumlah} Unit</span>)}
                                       {(!item.chargers || item.chargers.length === 0) && <span className="text-slate-400 italic">Kosong</span>}
                                    </div>
                                 </td>
                                 <td className="py-2 px-2 md:py-3 md:px-3">
                                    <div className="space-y-1">
                                      {(item.pics || []).map((p, i) => <div key={i} className="flex items-center gap-1.5 md:gap-2"><span className="w-4 h-4 md:w-5 md:h-5 rounded-full bg-slate-200 flex items-center justify-center text-[9px] md:text-[10px] font-bold text-slate-500">{p.charAt(0)}</span><span className="text-slate-600">{p}</span></div>)}
                                      {(!item.pics || item.pics.length === 0) && <span className="text-slate-400 italic">Kosong</span>}
                                    </div>
                                 </td>
                                 <td className="py-2 px-2 md:py-3 md:px-3"><div className="flex items-center gap-2"><div className="flex-1 h-1.5 md:h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${progress}%` }}></div></div><span className="font-bold text-slate-700">{progress}%</span></div></td>
                                 <td className="py-2 px-2 md:py-3 md:px-3"><p className="whitespace-normal break-words max-w-[150px] md:max-w-[200px] text-slate-600">{item.keterangan || <span className="italic text-slate-400">Kosong</span>}</p></td>
                                 
                                 <td className="py-2 px-2 md:py-3 md:px-3 text-center lg:sticky lg:right-0 z-20 lg:z-40 bg-white group-hover:bg-slate-50 border-l border-slate-200 shadow-[-8px_0_10px_-5px_rgba(0,0,0,0.05)] transition-colors align-middle">
                                   <div className="flex gap-1 md:gap-2 justify-center items-center h-full">
                                     <button onClick={() => handleOpenEditForm(item)} className="px-2 py-1 md:px-4 md:py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded font-bold flex items-center gap-1 transition-colors text-[9px] md:text-[10px] cursor-pointer" title="Edit Lokasi"><Edit2 className="w-3 h-3 md:w-4 md:h-4" /> <span className="hidden sm:inline">Edit</span></button>
                                     <button onClick={() => handleDeleteLocation(item.id)} className="p-1 md:p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer" title="Hapus Lokasi"><Trash2 className="w-3 h-3 md:w-4 md:h-4" /></button>
                                   </div>
                                 </td>
                               </tr>
                             )})}
                             {filteredLocations.length === 0 && (
                               <tr><td colSpan="10" className="py-12 text-center text-slate-500 font-medium">Pencarian "{searchQuery}" tidak ditemukan bray.</td></tr>
                             )}
                           </tbody>
                         </table>
                       </div>

                       {filteredLocations.length > 0 && (
                         <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3 bg-white border-t border-slate-100 shrink-0">
                           <div className="flex items-center gap-2">
                             <span className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-wider">Tampilkan</span>
                             <select 
                               value={itemsPerPage} 
                               onChange={(e) => {
                                 setItemsPerPage(Number(e.target.value));
                                 setCurrentPage(1);
                               }}
                               className="py-1 px-2 text-[10px] md:text-xs border border-slate-200 rounded outline-none focus:border-blue-500 bg-slate-50 text-slate-600 font-bold cursor-pointer"
                             >
                               <option value={10}>10</option>
                               <option value={25}>25</option>
                               <option value={50}>50</option>
                               <option value={75}>75</option>
                               <option value={100}>100</option>
                             </select>
                             <span className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-wider hidden sm:inline">Data</span>
                           </div>
                           
                           <span className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-wider text-center">
                             Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, sortedDashboardLocations.length)} dari {sortedDashboardLocations.length}
                           </span>
                           
                           <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                             <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1} className="p-1 md:p-1.5 text-slate-400 hover:text-blue-600 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors cursor-pointer">
                               <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                             </button>
                             <div className="flex items-center px-1 gap-1">
                               {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                 <button 
                                   key={page}
                                   onClick={() => setCurrentPage(page)}
                                   className={`w-6 h-6 md:w-8 md:h-8 rounded-md text-[10px] md:text-xs font-bold transition-colors cursor-pointer ${currentPage === page ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-blue-100'}`}
                                 >
                                   {page}
                                 </button>
                               ))}
                             </div>
                             <button onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages} className="p-1 md:p-1.5 text-slate-400 hover:text-blue-600 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors cursor-pointer">
                               <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                             </button>
                           </div>
                         </div>
                       )}
                     </div>
                   </>
                 )}

                 {formDraft && (
                   <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col flex-1 overflow-hidden relative w-full">
                     <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 md:p-6 border-b border-slate-100 bg-white z-20 shrink-0 shadow-sm">
                       <div className="flex items-center gap-3 md:gap-4 w-full sm:w-auto">
                         <button onClick={() => setFormDraft(null)} className="p-1.5 md:p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors cursor-pointer" title="Kembali"><ChevronLeft className="w-5 h-5"/></button>
                         <div>
                            <h3 className="text-lg md:text-xl font-bold text-slate-800">{formDraft.isNew ? 'Tambah Lokasi Baru' : 'Edit Progress Lokasi'}</h3>
                            <p className="text-[10px] md:text-xs text-slate-500 mt-1 hidden sm:block">{formDraft.isNew ? 'Isi data awal lokasi baru' : `Update progres pengerjaan untuk ${formDraft.lokasi}`}</p>
                         </div>
                       </div>
                       <div className="flex gap-2 w-full sm:w-auto">
                         <button onClick={() => setFormDraft(null)} className="flex-1 sm:flex-none px-4 py-2 text-slate-500 font-bold hover:bg-slate-100 rounded-lg transition-colors text-xs md:text-sm cursor-pointer">Batal</button>
                         <button onClick={handleSaveForm} className="flex-1 sm:flex-none justify-center px-4 md:px-5 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg flex items-center gap-2 shadow-sm transition-colors text-xs md:text-sm cursor-pointer"><Save className="w-4 h-4"/> Simpan</button>
                       </div>
                     </div>

                     <div className="p-4 md:p-6 overflow-y-auto flex-1">
                       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 pb-12">
                         
                         <div className="lg:col-span-1 space-y-6">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                               <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><Home className="w-4 h-4 text-blue-500"/> Profil Lokasi</h4>
                               <div className="space-y-4">
                                  <div>
                                     <label className="block text-xs font-bold text-slate-600 mb-1">Kategori Lokasi</label>
                                     <select value={formDraft.kategori || 'Umum'} onChange={(e) => updateDraftField('kategori', e.target.value)} className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs font-bold text-slate-700 bg-white">
                                       <option value="Umum">Umum</option>
                                       <option value="SPBU">SPBU</option>
                                       <option value="Rest Area">Rest Area</option>
                                     </select>
                                  </div>
                                  <div>
                                     <label className="block text-xs font-bold text-slate-600 mb-1">Nama Lokasi</label>
                                     <input type="text" value={formDraft.lokasi} onChange={(e) => updateDraftField('lokasi', e.target.value)} className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 outline-none text-xs md:text-sm" placeholder="Masukkan nama lokasi..." />
                                  </div>
                                  <div>
                                     <label className="block text-xs font-bold text-slate-600 mb-1">Link Google Maps (Opsional)</label>
                                     <input type="text" value={formDraft.gmapsLink || ''} onChange={(e) => updateDraftField('gmapsLink', e.target.value)} className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 outline-none text-xs" placeholder="https://maps.google.com/..." />
                                  </div>
                                  <div>
                                     <label className="block text-xs font-bold text-slate-600 mb-1">Keterangan / Catatan Tambahan</label>
                                     <textarea value={formDraft.keterangan} onChange={(e) => updateDraftField('keterangan', e.target.value)} className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 outline-none text-xs min-h-[80px]" placeholder="Keterangan kondisi lapangan..."></textarea>
                                  </div>
                               </div>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                               <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-blue-500"/> Hardware & Tim</h4>
                               
                               <div className="mb-5">
                                  <label className="block text-xs font-bold text-slate-600 mb-2">Daftar Charger</label>
                                  <div className="space-y-2">
                                    {(formDraft.chargers || []).map((chg, idx) => (
                                      <div key={idx} className="flex gap-1.5 items-center flex-wrap sm:flex-nowrap">
                                        <select value={chg.jenis || ''} onChange={e => handleDraftArrayUpdate('chargers', idx, 'jenis', e.target.value)} className="flex-1 w-full sm:w-auto p-1.5 border border-slate-300 rounded outline-none focus:border-blue-500 text-[11px] bg-white">
                                          <option value="" disabled>Jenis</option><option value="7kW AC">7kW AC</option><option value="22kW AC">22kW AC</option><option value="30kW DC">30kW DC</option><option value="60kW DC">60kW DC</option><option value="120kW DC">120kW DC</option><option value="240kW DC">240kW DC</option>
                                        </select>
                                        <select value={chg.brand || ''} onChange={e => handleDraftArrayUpdate('chargers', idx, 'brand', e.target.value)} className="flex-1 w-full sm:w-auto p-1.5 border border-slate-300 rounded outline-none focus:border-blue-500 text-[11px] bg-white">
                                          <option value="" disabled>Brand</option><option value="TIDE">TIDE</option><option value="Moderntec">Moderntec</option><option value="Teison">Teison</option><option value="Starcharge">Starcharge</option>
                                        </select>
                                        <div className="flex gap-1.5 w-full sm:w-auto">
                                          <input type="number" placeholder="Qty" value={chg.jumlah || ''} onChange={e => handleDraftArrayUpdate('chargers', idx, 'jumlah', parseInt(e.target.value) || 0)} className="w-16 p-1.5 border border-slate-300 rounded outline-none focus:border-blue-500 text-[11px] bg-white flex-1" />
                                          <button onClick={() => handleDraftArrayRemove('chargers', idx)} className="text-slate-400 hover:text-red-500 p-1.5 rounded transition-colors bg-white border border-slate-300 shrink-0 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      </div>
                                    ))}
                                    <button onClick={() => handleDraftArrayAdd('chargers', {jenis: '', brand: '', jumlah: 1})} className="text-[11px] font-bold bg-blue-100 text-blue-700 px-3 py-2 rounded flex items-center justify-center gap-1 hover:bg-blue-200 transition-colors w-full mt-2 cursor-pointer"><Plus className="w-3 h-3"/> Tambah Mesin Charger</button>
                                  </div>
                               </div>

                               <div>
                                  <label className="block text-xs font-bold text-slate-600 mb-2">Tim PIC Lapangan</label>
                                  <div className="space-y-2">
                                    {(formDraft.pics || []).map((pic, idx) => (
                                      <div key={idx} className="flex gap-1.5 items-center">
                                        <input type="text" placeholder="Nama PIC..." value={pic || ''} onChange={e => handleDraftArrayUpdateString('pics', idx, e.target.value)} className="flex-1 p-2 border border-slate-300 rounded outline-none focus:border-blue-500 text-xs bg-white" />
                                        <button onClick={() => handleDraftArrayRemove('pics', idx)} className="text-slate-400 hover:text-red-500 p-2 rounded transition-colors bg-white border border-slate-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                                      </div>
                                    ))}
                                    <button onClick={() => handleDraftArrayAdd('pics', '')} className="text-[11px] font-bold bg-blue-100 text-blue-700 px-3 py-2 rounded flex items-center justify-center gap-1 hover:bg-blue-200 transition-colors w-full cursor-pointer"><Plus className="w-3 h-3"/> Tambah PIC Baru</button>
                                  </div>
                               </div>
                            </div>
                         </div>

                         <div className="lg:col-span-2">
                            <h4 className="text-sm font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2"><Check className="w-4 h-4 text-green-500"/> Update Status Pengerjaan</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                               {['survey', 'teknis', 'dokumen', 'pln', 'izin', 'vendor', 'sales', 'pks', 'instalasi', 'testing', 'operasional'].map(stage => (
                                 <div key={stage} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm hover:border-blue-200 transition-colors">
                                   <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">{STAGE_NAME_MAP[stage]}</label>
                                   <FormEditableStatus draft={formDraft} stage={stage} updateDraftField={updateDraftField} />
                                 </div>
                               ))}
                            </div>
                         </div>

                       </div>
                     </div>
                   </div>
                 )}
               </div>
            )}

            {activeTab === 'settings' && (
              <div className="flex-1 overflow-y-auto lg:min-h-0 pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                  <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden w-full">
                    <div className="p-4 md:p-5 border-b border-slate-100"><h3 className="text-base md:text-lg font-bold text-slate-800">Daftar Pengguna Sistem</h3></div>
                    <div className="overflow-x-auto w-full">
                      <table className="w-full text-xs md:text-sm text-left min-w-[500px]">
                        <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] md:text-xs">
                          <tr><th className="py-3 px-4 md:px-5">NAMA PENGGUNA</th><th className="py-3 px-4 md:px-5">EMAIL</th><th className="py-3 px-4 md:px-5">ROLE</th><th className="py-3 px-4 md:px-5 text-center">AKSI</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {users.map(u => (
                            <tr key={u.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4 md:px-5 font-bold flex items-center gap-2">
                                 <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs shrink-0">{u.name.charAt(0)}</span> <span className="whitespace-nowrap">{u.name}</span>
                              </td>
                              <td className="py-3 px-4 md:px-5 text-slate-500">{u.email}</td>
                              <td className="py-3 px-4 md:px-5">
                                <span className={`px-2.5 py-1 rounded text-[10px] md:text-xs font-bold ${u.role === 'Admin' ? 'bg-purple-100 text-purple-700' : u.role === 'Editor' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{u.role}</span>
                              </td>
                              <td className="py-3 px-4 md:px-5 text-center">
                                 <div className="flex items-center justify-center gap-3">
                                   <button onClick={() => setEditUserModal({ isOpen: true, id: u.id, name: u.name, email: u.email, role: u.role, newPassword: '', accessProject: u.accessProject ?? true, accessMaintenance: u.accessMaintenance ?? true })} className="text-slate-400 hover:text-blue-500 cursor-pointer" title="Edit Pengguna"><Edit2 className="w-4 h-4" /></button>
                                   <button onClick={() => handleDeleteUser(u.id)} className="text-slate-400 hover:text-red-500 cursor-pointer" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                                 </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div>
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 md:p-5">
                      <h3 className="text-base md:text-lg font-bold text-slate-800 mb-4">Tambah Pengguna Baru</h3>
                      <form onSubmit={handleAddUser} className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Nama Lengkap</label>
                          <input type="text" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-xs md:text-sm" required />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                          <input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-xs md:text-sm" required />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Password Baru</label>
                          <input type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-xs md:text-sm" required />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Role</label>
                          <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-xs md:text-sm">
                            <option value="Admin">Admin</option>
                            <option value="Editor">Editor</option>
                            <option value="Viewer">Viewer</option>
                          </select>
                        </div>
                        
                        <div className="pt-2">
                          <label className="block text-xs font-bold text-slate-600 mb-2 border-b border-slate-100 pb-1">Hak Akses Modul</label>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                              <input type="checkbox" checked={newUser.accessProject} onChange={e => setNewUser({...newUser, accessProject: e.target.checked})} className="accent-blue-600 w-3.5 h-3.5" />
                              Project Mgt
                            </label>
                            <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                              <input type="checkbox" checked={newUser.accessMaintenance} onChange={e => setNewUser({...newUser, accessMaintenance: e.target.checked})} className="accent-blue-600 w-3.5 h-3.5" />
                              Maintenance
                            </label>
                          </div>
                        </div>

                        <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors text-sm mt-2 cursor-pointer">Simpan Pengguna</button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'calendar' && (() => {
              const year = calendarMonth.getFullYear();
              const month = calendarMonth.getMonth();
              const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const firstDayOfMonth = new Date(year, month, 1).getDay();

              return (
                <div className="flex-1 overflow-y-auto lg:min-h-0 pb-12 w-full">
                  <div className="bg-white p-4 md:p-8 rounded-xl shadow-sm border border-slate-100">
                     <div className="flex flex-col sm:flex-row justify-between items-center mb-4 md:mb-6 gap-3">
                       <h3 className="text-lg md:text-xl font-bold text-slate-800">
                         Jadwal {monthNames[month]} {year}
                       </h3>
                       <div className="flex gap-2">
                         <button onClick={handlePrevMonth} className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded transition-colors cursor-pointer" title="Bulan Sebelumnya"><ChevronLeft className="w-5 h-5" /></button>
                         <button onClick={handleNextMonth} className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded transition-colors cursor-pointer" title="Bulan Selanjutnya"><ChevronRight className="w-5 h-5" /></button>
                       </div>
                     </div>

                     <div className="overflow-x-auto w-full">
                       <div className="grid grid-cols-7 gap-[1px] bg-slate-200 border border-slate-200 rounded-lg overflow-hidden min-w-[700px]">
                         {['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'].map(d => (
                           <div key={d} className="bg-white py-2 text-center text-[10px] md:text-xs font-bold text-slate-600">{d}</div>
                         ))}

                         {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} className="bg-slate-50 min-h-[100px]"></div>)}

                         {Array.from({ length: daysInMonth }).map((_, i) => {
                           const dateNum = i + 1;
                           const fullDateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${dateNum.toString().padStart(2, '0')}`;
                           
                           const events = [];
                           filteredLocations.forEach(loc => {
                             ['survey', 'teknis', 'dokumen', 'pln', 'izin', 'vendor', 'sales', 'pks', 'instalasi', 'testing', 'operasional'].forEach(stage => {
                                if (loc[stage] && loc[stage].includes(`Jadwal ${fullDateStr}`)) {
                                   events.push({ locName: loc.lokasi, stageName: stage });
                                }
                                if (loc[stage] && loc[stage] === `Selesai ${fullDateStr}`) {
                                   events.push({ locName: loc.lokasi, stageName: `${stage} (Selesai)` });
                                }
                                if (loc[stage] && loc[stage] === `Beroperasi ${fullDateStr}`) {
                                   events.push({ locName: loc.lokasi, stageName: `${stage} (Beroperasi)` });
                                }
                             });
                           });

                           return (
                             <div key={i} className="bg-white min-h-[100px] p-1 md:p-2">
                               <span className={`text-[10px] md:text-xs font-bold block text-right ${new Date().getDate() === dateNum && new Date().getMonth() === month && new Date().getFullYear() === year ? 'text-blue-600 bg-blue-100 w-fit ml-auto px-1.5 rounded' : 'text-slate-400'}`}>
                                 {dateNum}
                               </span>
                               <div className="mt-1 space-y-1">
                                 {events.map((ev, idx) => (
                                   <div key={idx} className={`border p-1 md:p-1.5 rounded text-[9px] md:text-[10px] ${ev.stageName.includes('Selesai') || ev.stageName.includes('Beroperasi') ? 'bg-green-50 border-green-100 text-green-700' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                                      <div className="font-bold capitalize leading-tight">{ev.stageName}</div>
                                      <div className="text-slate-500 truncate leading-tight mt-0.5">{ev.locName}</div>
                                   </div>
                                 ))}
                               </div>
                             </div>
                           );
                         })}
                       </div>
                     </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </main>
    </div>
  );
}

// --- KOMPONEN BANTUAN ---

function StatusBadge({ status }) {
  if (!status) return null;
  
  if (status.startsWith('Selesai') || status.startsWith('Beroperasi')) {
    const parts = status.split(' ');
    const label = status.startsWith('Selesai') ? 'Selesai' : 'Beroperasi';
    if (parts.length > 1 && parts[1].match(/^\d{4}-\d{2}-\d{2}$/)) {
      const dateStr = parts[1];
      const [year, month, day] = dateStr.split('-');
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
      const displayDate = `${day} ${monthNames[parseInt(month, 10) - 1]} ${year}`;
      
      return (
        <div className="flex flex-col w-full text-center shadow-sm">
          <span className="bg-green-100 text-green-700 border border-green-200 border-b-0 rounded-t py-1 font-bold">{label}</span>
          <span className="bg-white text-slate-600 border border-green-200 rounded-b py-1 flex items-center justify-center gap-1 font-medium whitespace-nowrap px-1 text-[11px]"><Calendar className="w-3 h-3 shrink-0" /> {displayDate}</span>
        </div>
      );
    }
    return <span className="px-3 py-1 rounded bg-green-100 text-green-700 border border-green-200 block text-center w-full shadow-sm font-bold">{label}</span>;
  }
  
  if (status === 'Non PLN') return <span className="px-3 py-1 rounded bg-teal-100 text-teal-700 border border-teal-200 block text-center w-full shadow-sm font-bold whitespace-nowrap">Non PLN</span>;
  if (status === 'Belum Beroperasi') return <span className="px-3 py-1 rounded bg-slate-100 text-slate-500 border border-slate-200 block text-center w-full shadow-sm font-bold whitespace-nowrap">Belum Berop.</span>;
  if (status === 'Tidak Beroperasi') return <span className="px-3 py-1 rounded bg-red-100 text-red-700 border border-red-200 block text-center w-full shadow-sm font-bold whitespace-nowrap">Tidak Berop.</span>;
  if (status === 'Proses') return <span className="px-3 py-1 rounded bg-amber-100 text-amber-700 border border-amber-200 block text-center w-full shadow-sm font-bold">Proses</span>;
  if (status === 'Belum') return <span className="px-3 py-1 rounded bg-slate-100 text-slate-500 border border-slate-200 block text-center w-full">Belum</span>;
  
  if (status.startsWith('Jadwal')) {
    const dateStr = status.replace('Jadwal ', '');
    const [year, month, day] = dateStr.split('-');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    const displayDate = `${day} ${monthNames[parseInt(month, 10) - 1]} ${year}`;
    
    return (
      <div className="flex flex-col w-full text-center shadow-sm">
        <span className="bg-blue-100 text-blue-700 border border-blue-200 border-b-0 rounded-t py-1 font-bold">Jadwal</span>
        <span className="bg-white text-slate-600 border border-blue-200 rounded-b py-1 flex items-center justify-center gap-1 font-medium whitespace-nowrap px-1 text-[11px]"><Calendar className="w-3 h-3 shrink-0" /> {displayDate}</span>
      </div>
    );
  }
  return <span>{status}</span>;
}

function FolderBadge({ status, folderLink }) {
  const handleClick = () => {
    if (folderLink) {
      const url = folderLink.startsWith('http') ? folderLink : `https://${folderLink}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };
  return (
    <div onClick={handleClick} className={`w-full text-center ${folderLink ? 'cursor-pointer hover:brightness-95 transition-all' : ''}`}>
      <StatusBadge status={status} />
    </div>
  );
}

function ChecklistBadge({ status, checklist, type }) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState('bottom');
  const badgeRef = useRef(null);
  
  const ITEMS = type === 'dokumen' ? DOKUMEN_ITEMS : IZIN_ITEMS;
  const safeChecklist = checklist || {};

  const handleMouseEnter = () => {
    if (window.innerWidth < 1024) return;
    if (badgeRef.current) {
      const rect = badgeRef.current.getBoundingClientRect();
      if (window.innerHeight - rect.bottom < 300) {
        setPosition('top');
      } else {
        setPosition('bottom');
      }
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    setIsOpen(false); 
  };

  const toggleMobileOpen = () => {
    if (window.innerWidth < 1024) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div 
      ref={badgeRef}
      className="relative flex flex-col w-full text-center cursor-pointer group" 
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={toggleMobileOpen}
    >
      <div className="relative z-10 w-full hover:brightness-95 transition-all">
        <StatusBadge status={status} />
      </div>
      
      {isOpen && (
        <div className={`absolute left-1/2 -translate-x-1/2 w-max max-w-[280px] md:max-w-xs z-50 ${position === 'top' ? 'bottom-full pb-2' : 'top-full pt-2'}`}>
          <div className="bg-white border border-slate-200 rounded-lg shadow-xl p-3 md:p-4 text-left cursor-default">
            <p className="text-[11px] md:text-xs font-bold text-slate-700 mb-3 border-b border-slate-100 pb-2 whitespace-nowrap">
              {type === 'dokumen' ? 'Detail Dokumen Teknis' : 'Detail Perizinan'}
            </p>
            <div className="space-y-2.5">
              {ITEMS.map(item => {
                const isChecked = typeof safeChecklist[item.key] === 'object' ? safeChecklist[item.key]?.checked : safeChecklist[item.key];
                const linkOrValue = typeof safeChecklist[item.key] === 'object' ? safeChecklist[item.key]?.link : '';
                
                const content = (
                  <div className="flex items-start gap-2 text-[11px] md:text-xs group/link">
                    {isChecked ? <Check className="w-3.5 h-3.5 md:w-4 md:h-4 text-green-500 shrink-0 mt-px" /> : <X className="w-3.5 h-3.5 md:w-4 md:h-4 text-red-400 shrink-0 mt-px" />}
                    <div className="flex flex-col text-left">
                      <span className={`whitespace-normal leading-tight ${isChecked ? 'text-slate-700 font-medium' : 'text-slate-400'} ${item.type !== 'text' && linkOrValue ? 'group-hover/link:underline group-hover/link:text-blue-600 transition-colors' : ''}`}>
                        {item.label}
                      </span>
                      {item.type === 'text' && linkOrValue && (
                        <span className="text-[9px] md:text-[10px] text-slate-500 font-medium mt-0.5">{linkOrValue}</span>
                      )}
                    </div>
                    {item.type !== 'text' && linkOrValue && <ExternalLink className="w-3 h-3 text-slate-400 group-hover/link:text-blue-500 shrink-0 mt-0.5 hidden md:block" />}
                  </div>
                );

                return (item.type !== 'text' && linkOrValue) ? (
                  <a key={item.key} href={linkOrValue.startsWith('http') ? linkOrValue : `https://${linkOrValue}`} target="_blank" rel="noreferrer" className="block">
                    {content}
                  </a>
                ) : (
                  <div key={item.key} className="block">{content}</div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MediaBadge({ status, links, folderLink, title }) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState('bottom');
  const badgeRef = useRef(null);
  const safeLinks = links || [];

  const getGDriveThumbnailUrl = (url) => {
    if (!url) return '';
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w500`; 
    }
    return url;
  };

  const handleMouseEnter = () => {
    if (window.innerWidth < 1024) return;
    if (badgeRef.current) {
      const rect = badgeRef.current.getBoundingClientRect();
      if (window.innerHeight - rect.bottom < 250) {
        setPosition('top');
      } else {
        setPosition('bottom');
      }
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    setIsOpen(false);
  };

  const handleClick = (e) => {
    if (window.innerWidth < 1024 && (safeLinks.length > 0 || folderLink)) {
      setIsOpen(!isOpen);
      return;
    }

    if (folderLink && window.innerWidth >= 1024) {
      const url = folderLink.startsWith('http') ? folderLink : `https://${folderLink}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div 
      ref={badgeRef}
      className={`relative flex flex-col w-full text-center ${folderLink || safeLinks.length > 0 ? 'cursor-pointer' : 'cursor-default'} group`} 
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div className="relative z-10 w-full hover:brightness-95 transition-all">
        <StatusBadge status={status} />
      </div>
      
      {isOpen && (
        <div 
          onClick={(e) => e.stopPropagation()} 
          className={`absolute left-1/2 -translate-x-1/2 w-max min-w-[200px] max-w-[250px] md:max-w-[280px] z-50 ${position === 'top' ? 'bottom-full pb-2' : 'top-full pt-2'}`}
        >
          <div className="bg-white border border-slate-200 rounded-lg shadow-xl p-3 text-left cursor-default">
            <p className="text-[11px] md:text-xs font-bold text-slate-700 mb-3 border-b border-slate-100 pb-2 flex items-center gap-1.5 whitespace-nowrap">
              <ImageIcon className="w-4 h-4 text-blue-500" /> Lampiran {title}
            </p>
            {safeLinks.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {safeLinks.map((link, idx) => (
                  <a 
                    key={idx} 
                    href={link.startsWith('http') ? link : `https://${link}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    onClick={(e) => e.stopPropagation()} 
                    className="block relative group/img overflow-hidden rounded border border-slate-200 aspect-square bg-slate-50"
                  >
                    <img 
                      src={getGDriveThumbnailUrl(link)} 
                      alt={`Bukti ${idx+1}`} 
                      className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-300" 
                      onError={(e) => { 
                        e.target.onerror = null; 
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdib3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjY2JkNWUxIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMyIgeT0iMyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiIgcnk9IjIiPjwvcmVjdD48Y2lyY2xlIGN4PSI4LjUiIGN5PSI4LjUiIHI9IjEuNSI+PC9jaXJjbGU+PHBvbHlsaW5lIHBvaW50cz0iMjEgMTUgMTYgMTAgNSAyMSI+PC9wb2x5bGluZT48L3N2Zz4='; 
                        e.target.className = "w-full h-full p-4 object-contain opacity-50 group-hover/img:scale-100 transition-none";
                      }} 
                    />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity">
                      <ExternalLink className="w-5 h-5 text-white" />
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-[10px] md:text-xs text-slate-400 italic text-center py-3">Belum ada lampiran foto/video.</p>
            )}
            {folderLink && (
               <a href={folderLink.startsWith('http') ? folderLink : `https://${folderLink}`} target="_blank" rel="noreferrer" className="block mt-3 pt-2 border-t border-slate-100 text-[9px] md:text-[10px] text-slate-500 hover:text-blue-600 text-center flex items-center justify-center gap-1 transition-colors">
                 <Folder className="w-3 h-3"/> Klik di sini buka folder GDrive
               </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FormEditableStatus({ draft, stage, updateDraftField }) {
  if (stage === 'dokumen' || stage === 'izin') {
    const isDokumen = stage === 'dokumen';
    const checklistField = isDokumen ? 'dokumenChecklist' : 'izinChecklist';
    const ITEMS = isDokumen ? DOKUMEN_ITEMS : IZIN_ITEMS;
    
    const defaultChecklist = ITEMS.reduce((acc, curr) => ({ ...acc, [curr.key]: { checked: false, link: '' } }), {});
    const checklist = draft[checklistField] || defaultChecklist;
    
    const handleSelectChange = (e) => {
      const val = e.target.value;
      updateDraftField(stage, val);
      if (val === 'Belum') {
        updateDraftField(checklistField, defaultChecklist);
      }
    };

    const handleCheck = (key, checked) => {
      const currentVal = checklist[key] || { checked: false, link: '' };
      const currentLink = typeof currentVal === 'object' ? currentVal.link : '';
      const newChecklist = { ...checklist, [key]: { checked, link: currentLink } };
      
      const isAllChecked = ITEMS.every(item => {
        if (item.key === 'proyeksi3d') return true; 
        const val = newChecklist[item.key];
        return typeof val === 'object' ? val?.checked : val;
      });
      
      updateDraftField(checklistField, newChecklist);
      updateDraftField(stage, isAllChecked ? 'Selesai' : 'Proses');
    };

    const handleLinkChange = (key, link) => {
      const currentVal = checklist[key] || { checked: false, link: '' };
      const isChecked = typeof currentVal === 'object' ? currentVal.checked : currentVal;
      const newChecklist = { ...checklist, [key]: { checked: isChecked, link } };
      updateDraftField(checklistField, newChecklist);
    };

    return (
      <div className="flex flex-col gap-2 w-full">
        <select value={draft[stage]} onChange={handleSelectChange} className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 text-[11px] md:text-xs font-bold bg-white">
          <option value="Belum">Belum</option>
          <option value="Proses">Proses</option>
          {draft[stage] === 'Selesai' && <option value="Selesai" disabled>Selesai</option>}
        </select>
        
        {(draft[stage] === 'Proses' || draft[stage] === 'Selesai') && (
          <div className="flex flex-col gap-3 mt-2 p-2.5 md:p-3 bg-slate-50 border border-slate-200 rounded text-[11px] md:text-xs">
            {ITEMS.map(item => {
              const currentVal = checklist[item.key];
              const isChecked = typeof currentVal === 'object' ? currentVal?.checked : currentVal || false;
              const linkOrValue = typeof currentVal === 'object' ? currentVal?.link : '';

              return (
                <div key={item.key} className="flex flex-col gap-2 border-b border-slate-200 pb-3 last:border-0 last:pb-0">
                  <label className="flex items-start gap-2 cursor-pointer hover:text-blue-600 transition-colors group">
                    <input type="checkbox" checked={isChecked} onChange={(e) => handleCheck(item.key, e.target.checked)} className="accent-blue-600 w-4 h-4 cursor-pointer shrink-0" /> 
                    <span className="font-bold text-slate-700 whitespace-normal leading-tight group-hover:text-blue-600 transition-colors pt-0.5">{item.label}</span>
                  </label>
                  <input 
                    type="text" 
                    value={linkOrValue} 
                    onChange={(e) => handleLinkChange(item.key, e.target.value)} 
                    placeholder={item.type === 'text' ? item.placeholder : "Link GDrive dokumen..."} 
                    className="w-[calc(100%-24px)] ml-[24px] p-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-[10px] md:text-xs bg-white" 
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (['survey', 'teknis', 'pln', 'instalasi', 'testing'].includes(stage)) {
    const linksField = stage + 'Links';
    const folderField = stage + 'FolderLink';
    
    const links = draft[linksField] || [];
    const folderLink = draft[folderField] || '';
    const isJadwal = draft[stage]?.startsWith('Jadwal');
    
    return (
      <div className="flex flex-col gap-2 w-full">
        <select value={isJadwal ? 'Jadwal' : draft[stage]} onChange={(e) => updateDraftField(stage, e.target.value === 'Jadwal' ? 'Jadwal ' : e.target.value)} className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 text-[11px] md:text-xs font-bold bg-white">
          <option value="Belum">Belum</option>
          <option value="Proses">Proses</option>
          <option value="Selesai">Selesai</option>
          {stage === 'pln' && <option value="Non PLN">Non PLN</option>}
          <option value="Jadwal">Jadwal Penentuan</option>
        </select>
        
        {isJadwal && (
          <input type="date" value={draft[stage].replace('Jadwal ', '')} onChange={(e) => updateDraftField(stage, `Jadwal ${e.target.value}`)} className="w-full p-2 border border-slate-300 rounded text-slate-700 text-[11px] md:text-xs font-bold bg-white" />
        )}

        {(draft[stage] === 'Proses' || draft[stage] === 'Selesai' || draft[stage] === 'Non PLN') && (
          <div className="flex flex-col gap-3 mt-2 p-2.5 md:p-3 bg-slate-50 border border-slate-200 rounded text-[11px] md:text-xs">
            <div className="border-b border-slate-200 pb-3">
               <span className="font-bold text-slate-700 flex items-center gap-1.5 mb-2"><Folder className="w-3.5 h-3.5 text-blue-500"/> Folder Master GDrive</span>
               <input 
                 type="text" 
                 value={folderLink} 
                 onChange={(e) => updateDraftField(folderField, e.target.value)} 
                 className="w-full p-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-[10px] md:text-xs bg-white" 
                 placeholder="Link folder Google Drive..." 
               />
            </div>

            <div>
               <span className="font-bold text-slate-700 flex items-center gap-1.5 mb-2"><ImageIcon className="w-3.5 h-3.5 text-blue-500"/> Lampiran Gambar</span>
               <div className="space-y-2">
                 {links.map((link, idx) => (
                   <div key={idx} className="flex items-center gap-2">
                     <input 
                       type="text" 
                       value={link} 
                       onChange={(e) => {
                         const newLinks = [...links];
                         newLinks[idx] = e.target.value;
                         updateDraftField(linksField, newLinks);
                       }} 
                       className="flex-1 p-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-[10px] md:text-xs bg-white" 
                       placeholder="Paste link file GDrive..." 
                     />
                     <button onClick={() => {
                       const newLinks = [...links];
                       newLinks.splice(idx, 1);
                       updateDraftField(linksField, newLinks);
                     }} className="text-slate-400 hover:text-red-500 transition-colors p-1.5 md:p-2 bg-white border border-slate-200 rounded cursor-pointer"><Trash2 className="w-4 h-4"/></button>
                   </div>
                 ))}
                 <button onClick={() => updateDraftField(linksField, [...links, ''])} className="text-[10px] md:text-xs font-bold bg-blue-100 text-blue-700 px-3 py-2 rounded flex items-center justify-center gap-1 hover:bg-blue-200 transition-colors w-full mt-2 cursor-pointer"><Plus className="w-3.5 h-3.5"/> Tambah Thumbnail File</button>
               </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'operasional') {
    const folderField = stage + 'FolderLink';
    const folderLink = draft[folderField] || '';
    const isBeroperasi = draft[stage]?.startsWith('Beroperasi');

    return (
      <div className="flex flex-col gap-2 w-full">
        <select 
          value={isBeroperasi ? 'Beroperasi' : draft[stage] || 'Belum Beroperasi'} 
          onChange={(e) => {
            const val = e.target.value;
            updateDraftField(stage, val === 'Beroperasi' ? 'Beroperasi ' : val);
          }} 
          className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 text-[11px] md:text-xs font-bold bg-white"
        >
          <option value="Belum Beroperasi">Belum Beroperasi</option>
          <option value="Beroperasi">Beroperasi</option>
          <option value="Tidak Beroperasi">Tidak Beroperasi</option>
        </select>

        {isBeroperasi && (
          <input 
            type="date" 
            value={draft[stage].replace('Beroperasi ', '')} 
            onChange={(e) => updateDraftField(stage, `Beroperasi ${e.target.value}`)} 
            className="w-full p-2 border border-slate-300 rounded text-slate-700 text-[11px] md:text-xs font-bold bg-white" 
          />
        )}

        {(draft[stage]?.startsWith('Beroperasi') || draft[stage]?.startsWith('Tidak Beroperasi')) && (
          <div className="flex flex-col gap-2 mt-2 p-2.5 md:p-3 bg-slate-50 border border-slate-200 rounded text-[11px] md:text-xs">
             <span className="font-bold text-slate-700 flex items-center gap-1.5"><Folder className="w-3.5 h-3.5 text-blue-500"/> Link BAST (GDrive)</span>
             <input 
               type="text" 
               value={folderLink} 
               onChange={(e) => updateDraftField(folderField, e.target.value)} 
               className="w-full p-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-[10px] md:text-xs bg-white mt-1" 
               placeholder="Link folder/file Google Drive..." 
             />
          </div>
        )}
      </div>
    );
  }

  if (['vendor', 'sales', 'pks'].includes(stage)) {
    const folderField = stage + 'FolderLink';
    const folderLink = draft[folderField] || '';
    const isPksSelesai = stage === 'pks' && draft[stage]?.startsWith('Selesai');
    
    return (
      <div className="flex flex-col gap-2 w-full">
        <select 
          value={isPksSelesai ? 'Selesai' : draft[stage]} 
          onChange={(e) => {
            const val = e.target.value;
            updateDraftField(stage, (stage === 'pks' && val === 'Selesai') ? 'Selesai ' : val);
          }} 
          className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 text-[11px] md:text-xs font-bold bg-white"
        >
          <option value="Belum">Belum</option>
          <option value="Proses">Proses</option>
          <option value="Selesai">Selesai</option>
        </select>
        
        {isPksSelesai && (
          <input 
            type="date" 
            value={draft[stage].replace('Selesai ', '')} 
            onChange={(e) => updateDraftField(stage, `Selesai ${e.target.value}`)} 
            className="w-full p-2 border border-slate-300 rounded text-slate-700 text-[11px] md:text-xs font-bold bg-white" 
          />
        )}
        
        {(draft[stage]?.startsWith('Proses') || draft[stage]?.startsWith('Selesai')) && (
          <div className="flex flex-col gap-2 mt-2 p-2.5 md:p-3 bg-slate-50 border border-slate-200 rounded text-[11px] md:text-xs">
             <span className="font-bold text-slate-700 flex items-center gap-1.5"><Folder className="w-3.5 h-3.5 text-blue-500"/> Link GDrive</span>
             <input 
               type="text" 
               value={folderLink} 
               onChange={(e) => updateDraftField(folderField, e.target.value)} 
               className="w-full p-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-[10px] md:text-xs bg-white mt-1" 
               placeholder="Link folder Google Drive..." 
             />
          </div>
        )}
      </div>
    );
  }

  return (
     <select value={draft[stage]} onChange={(e) => updateDraftField(stage, e.target.value)} className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 text-[11px] md:text-xs font-bold bg-white">
       <option value="Belum">Belum</option>
       <option value="Proses">Proses</option>
       <option value="Selesai">Selesai</option>
     </select>
  );
}