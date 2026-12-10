import { PAGE_WIDTH } from './ui'

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-slate-200">
      <div className={`${PAGE_WIDTH} py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-slate-400`}>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-600">EventPulse</span>
          <span>© 2025</span>
        </div>
        <div className="flex items-center gap-5">
          <a href="#" className="hover:text-slate-600 transition-colors">Terms</a>
          <a href="#" className="hover:text-slate-600 transition-colors">Privacy</a>
          <a href="#" className="hover:text-slate-600 transition-colors">Support</a>
        </div>
      </div>
    </footer>
  )
}
