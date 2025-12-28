import Link from 'next/link';
import { ArrowRight, Activity, ShieldCheck, FileKey } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">O</div>
            <span className="font-bold text-xl text-slate-800">OphthalmoAI</span>
          </div>
          <nav>
            <Link href="/dashboard" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition">
              Launch Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center py-20">
        <div className="space-y-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            AI-Powered Medical Diagnostics
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
            Early Detection for <br /> <span className="text-blue-600">Retinal Diseases</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Advanced Deep Learning system capable of detecting Cataracts, Glaucoma, Diabetic Retinopathy, and other eye conditions with high precision using standard retinal fundus images.
          </p>
          <div className="pt-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-full font-bold text-lg hover:bg-blue-700 transition transform hover:-translate-y-1 shadow-xl hover:shadow-2xl"
            >
              Start Diagnosis Now <ArrowRight size={20} />
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full text-left">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-100 transition">
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 mb-4">
              <Activity />
            </div>
            <h3 className="font-bold text-lg mb-2">Multiclass Detection</h3>
            <p className="text-slate-500">Identifies 8 distinct retinal conditions including normal healthy eyes.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-100 transition">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-4">
              <ShieldCheck />
            </div>
            <h3 className="font-bold text-lg mb-2">Quality Assurance</h3>
            <p className="text-slate-500">Automated image quality checks for blur, brightness, and contrast before analysis.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-100 transition">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600 mb-4">
              <FileKey />
            </div>
            <h3 className="font-bold text-lg mb-2">Clinical Reports</h3>
            <p className="text-slate-500">Generates instant PDF reports with probability graphs and medical disclaimers.</p>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t py-8 text-center text-slate-400 text-sm">
        &copy; 2025 OphthalmoAI Research Project. For Demonstration Purposes Only.
      </footer>
    </div>
  );
}
