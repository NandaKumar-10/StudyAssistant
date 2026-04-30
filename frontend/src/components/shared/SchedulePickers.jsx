import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Clock, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── DatePicker ────────────────────────────────────────────────────────────────
// value: 'YYYY-MM-DD' string  |  onChange(value: string)

export const DatePicker = ({ value, onChange, minDate }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const minDt = minDate ? new Date(minDate) : today;

    const parseValue = () => {
        if (!value) return null;
        const [y, m, d] = value.split('-').map(Number);
        return new Date(y, m - 1, d);
    };

    const selected = parseValue();
    const [viewDate, setViewDate] = useState(() => selected || new Date());
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
    const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

    const selectDay = (day) => {
        const d = new Date(year, month, day);
        if (d < minDt) return;
        const pad = (n) => String(n).padStart(2, '0');
        onChange(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
        setOpen(false);
    };

    const displayLabel = selected
        ? selected.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
        : 'Pick a date';

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const isSelected = (d) => {
        if (!selected || !d) return false;
        return selected.getFullYear() === year && selected.getMonth() === month && selected.getDate() === d;
    };

    const isToday = (d) => {
        if (!d) return false;
        const t = new Date();
        return t.getFullYear() === year && t.getMonth() === month && t.getDate() === d;
    };

    const isPast = (d) => {
        if (!d) return false;
        const cell = new Date(year, month, d);
        return cell < minDt;
    };

    return (
        <div ref={ref} className="relative w-full">
            <button
                type="button"
                onClick={() => setOpen(p => !p)}
                className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm text-left transition-all',
                    open
                        ? 'border-purple-400 ring-2 ring-purple-100 bg-white'
                        : 'border-gray-200 bg-white hover:border-purple-300'
                )}
            >
                <Calendar size={16} className={selected ? 'text-purple-500' : 'text-gray-300'} />
                <span className={selected ? 'text-gray-800 font-medium' : 'text-gray-400'}>
                    {displayLabel}
                </span>
            </button>

            {open && (
                <div className="absolute z-50 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* Month Nav */}
                    <div className="flex items-center justify-between mb-4">
                        <button type="button" onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                            <ChevronLeft size={16} />
                        </button>
                        <span className="text-sm font-bold text-gray-800">{MONTHS[month]} {year}</span>
                        <button type="button" onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    {/* Day headers */}
                    <div className="grid grid-cols-7 mb-1">
                        {DAYS.map(d => (
                            <div key={d} className="text-center text-[11px] font-bold text-gray-400 py-1">{d}</div>
                        ))}
                    </div>

                    {/* Day cells */}
                    <div className="grid grid-cols-7 gap-y-1">
                        {cells.map((day, idx) => (
                            <div key={idx} className="flex items-center justify-center">
                                {day ? (
                                    <button
                                        type="button"
                                        onClick={() => selectDay(day)}
                                        disabled={isPast(day)}
                                        className={cn(
                                            'w-8 h-8 rounded-full text-xs font-semibold transition-all',
                                            isSelected(day)
                                                ? 'bg-purple-600 text-white shadow-md'
                                                : isToday(day)
                                                    ? 'bg-purple-100 text-purple-700 font-bold'
                                                    : isPast(day)
                                                        ? 'text-gray-200 cursor-not-allowed'
                                                        : 'text-gray-700 hover:bg-purple-50 hover:text-purple-700'
                                        )}
                                    >
                                        {day}
                                    </button>
                                ) : <span />}
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
                        <button type="button" onClick={() => { onChange(''); setOpen(false); }} className="text-xs text-gray-400 hover:text-red-400 transition-colors">Clear</button>
                        <button type="button" onClick={() => { const t = new Date(); if (t >= minDt) { const pad = n => String(n).padStart(2, '0'); onChange(`${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`); setViewDate(t); setOpen(false); } }} className="text-xs text-purple-600 font-bold hover:underline">Today</button>
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── TimePicker ────────────────────────────────────────────────────────────────
// value: 'HH:MM' 24h string  |  onChange(value: string)

export const TimePicker = ({ value, onChange }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    // Parse stored HH:MM into display
    const parseValue = () => {
        if (!value) return { h: null, m: null, ampm: 'AM' };
        const [hh, mm] = value.split(':').map(Number);
        const ampm = hh >= 12 ? 'PM' : 'AM';
        const h = hh === 0 ? 12 : hh > 12 ? hh - 12 : hh;
        return { h, m: mm, ampm };
    };

    const { h: selH, m: selM, ampm: selAmPm } = parseValue();

    const [hour, setHour] = useState(selH || 9);
    const [minute, setMinute] = useState(selM !== null ? selM : 0);
    const [ampm, setAmpm] = useState(selAmPm || 'AM');

    useEffect(() => {
        if (!open) return;
        // sync from value when modal opens
        const { h, m, ampm: ap } = parseValue();
        if (h) setHour(h);
        if (m !== null) setMinute(m);
        if (ap) setAmpm(ap);
    }, [open]);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const commit = (h, m, ap) => {
        let hh = h % 12;
        if (ap === 'PM') hh += 12;
        if (ap === 'AM' && h === 12) hh = 0;
        const pad = n => String(n).padStart(2, '0');
        onChange(`${pad(hh)}:${pad(m)}`);
    };

    const changeHour = (delta) => {
        const nh = ((hour - 1 + delta + 12) % 12) + 1;
        setHour(nh);
        commit(nh, minute, ampm);
    };

    const changeMinute = (delta) => {
        const nm = (minute + delta + 60) % 60;
        setMinute(nm);
        commit(hour, nm, ampm);
    };

    const toggleAmPm = () => {
        const nap = ampm === 'AM' ? 'PM' : 'AM';
        setAmpm(nap);
        commit(hour, minute, nap);
    };

    const displayLabel = value
        ? (() => {
            const pad = n => String(n).padStart(2, '0');
            return `${pad(hour)}:${pad(minute)} ${ampm}`;
        })()
        : 'Pick a time';

    const QUICK_TIMES = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'];

    const applyQuick = (label) => {
        const [timePart, ap] = label.split(' ');
        let [hh, mm] = timePart.split(':').map(Number);
        if (ap === 'PM' && hh !== 12) hh += 12;
        if (ap === 'AM' && hh === 12) hh = 0;
        const pad = n => String(n).padStart(2, '0');
        onChange(`${pad(hh)}:${pad(mm)}`);
        setHour(hh > 12 ? hh - 12 : hh === 0 ? 12 : hh);
        setMinute(mm);
        setAmpm(ap);
        setOpen(false);
    };

    return (
        <div ref={ref} className="relative w-full">
            <button
                type="button"
                onClick={() => setOpen(p => !p)}
                className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm text-left transition-all',
                    open
                        ? 'border-indigo-400 ring-2 ring-indigo-100 bg-white'
                        : 'border-gray-200 bg-white hover:border-indigo-300'
                )}
            >
                <Clock size={16} className={value ? 'text-indigo-500' : 'text-gray-300'} />
                <span className={value ? 'text-gray-800 font-medium' : 'text-gray-400'}>
                    {displayLabel}
                </span>
            </button>

            {open && (
                <div className="absolute z-50 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* Spinner */}
                    <div className="flex items-center justify-center gap-3 mb-4">
                        {/* Hour */}
                        <div className="flex flex-col items-center">
                            <button type="button" onClick={() => changeHour(1)} className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"><ChevronUp size={18} /></button>
                            <div className="w-16 h-12 flex items-center justify-center bg-indigo-50 rounded-xl text-2xl font-bold text-indigo-700 select-none">
                                {String(hour).padStart(2, '0')}
                            </div>
                            <button type="button" onClick={() => changeHour(-1)} className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"><ChevronDown size={18} /></button>
                        </div>

                        <span className="text-2xl font-bold text-gray-400 mb-0.5">:</span>

                        {/* Minute */}
                        <div className="flex flex-col items-center">
                            <button type="button" onClick={() => changeMinute(5)} className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"><ChevronUp size={18} /></button>
                            <div className="w-16 h-12 flex items-center justify-center bg-indigo-50 rounded-xl text-2xl font-bold text-indigo-700 select-none">
                                {String(minute).padStart(2, '0')}
                            </div>
                            <button type="button" onClick={() => changeMinute(-5)} className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"><ChevronDown size={18} /></button>
                        </div>

                        {/* AM / PM */}
                        <div className="flex flex-col gap-1 ml-1">
                            <button
                                type="button"
                                onClick={toggleAmPm}
                                className={cn('px-3 py-1.5 rounded-lg text-xs font-bold transition-all', ampm === 'AM' ? 'bg-indigo-600 text-white shadow' : 'bg-gray-100 text-gray-500 hover:bg-gray-200')}
                            >AM</button>
                            <button
                                type="button"
                                onClick={toggleAmPm}
                                className={cn('px-3 py-1.5 rounded-lg text-xs font-bold transition-all', ampm === 'PM' ? 'bg-indigo-600 text-white shadow' : 'bg-gray-100 text-gray-500 hover:bg-gray-200')}
                            >PM</button>
                        </div>
                    </div>

                    {/* Quick picks */}
                    <div className="border-t border-gray-100 pt-3">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Quick pick</p>
                        <div className="grid grid-cols-4 gap-1">
                            {QUICK_TIMES.map(t => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => applyQuick(t)}
                                    className={cn(
                                        'text-[11px] font-semibold py-1 px-1.5 rounded-lg transition-all',
                                        displayLabel === t
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-gray-50 text-gray-600 hover:bg-indigo-50 hover:text-indigo-700'
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="w-full mt-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors"
                    >
                        Done
                    </button>
                </div>
            )}
        </div>
    );
};
