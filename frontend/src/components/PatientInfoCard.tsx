import React from 'react';
import { User, Calendar, FileDigit } from 'lucide-react';

interface PatientInfoCardProps {
    name: string;
    id: string;
    date: string;
}

const PatientInfoCard: React.FC<PatientInfoCardProps> = ({ name, id, date }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Patient Details</h3>
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                        <User size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Full Name</p>
                        <p className="font-medium text-slate-800">{name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                        <FileDigit size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Patient ID</p>
                        <p className="font-medium text-slate-800">{id}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                        <Calendar size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">Examination Date</p>
                        <p className="font-medium text-slate-800">{date}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientInfoCard;
