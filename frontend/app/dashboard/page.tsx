'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

export default function Dashboard() {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    api.get('/appointments/services').then(res => setServices(res.data));
  }, []);

  const fetchSlots = async () => {
    if (!selectedService || !date) return;
    const res = await api.get(`/appointments/available-slots?date=${date}&serviceId=${selectedService}`);
    setSlots(res.data);
  };

  const bookAppointment = async (startTime: string) => {
    try {
      await api.post('/appointments', { serviceId: selectedService, startTime });
      alert('Booked successfully!');
      fetchSlots();
    } catch (err) { alert('Booking failed'); }
  };

  return (
    <div className="p-10 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Book Appointment</h1>
        <Link href="/bulk" className="bg-gray-800 text-white px-4 py-2 rounded">Bulk Upload</Link>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <select onChange={e => setSelectedService(e.target.value)} className="p-3 border rounded">
          <option value="">Select Service</option>
          {services.map((s: any) => <option key={s.id} value={s.id}>{s.name} ({s.duration} min)</option>)}
        </select>
        <input type="date" onChange={e => setDate(e.target.value)} className="p-3 border rounded" />
      </div>

      <button onClick={fetchSlots} className="bg-blue-600 text-white px-6 py-2 rounded mb-8">Find Slots</button>

      <div className="grid grid-cols-3 gap-3">
        {slots.map((slot: any, i) => (
          <button key={i} onClick={() => bookAppointment(slot.start)} className="p-3 border border-blue-200 bg-blue-50 hover:bg-blue-600 hover:text-white rounded transition">
            {new Date(slot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </button>
        ))}
      </div>
    </div>
  );
}