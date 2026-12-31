"use client";
export default function Err({ reset }: { reset: () => void }) { return <div className="wrap py-28 text-center"><h1 className="text-4xl">Бет ашылмай қалды</h1><p className="mt-4">Сақталған жауаптарыңыз жоғалған жоқ.</p><button className="btn btn-gold mt-6" onClick={reset}>Қайта ашу</button></div>; }
