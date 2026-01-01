'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Calendar, Clock, Scissors, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/appointments/services')
      .then(res => setServices(res.data))
      .catch(err => console.error("Error fetching services:", err));
  }, []);

  const fetchSlots = async () => {
    if (!selectedService || !date) return alert('Please select a service and date');
    setLoading(true);
    try {
      const res = await api.get(`/appointments/available-slots?date=${date}&serviceId=${selectedService}`);
      setSlots(res.data);
    } catch (err) {
      console.error("Error fetching slots:", err);
    } finally {
      setLoading(false);
    }
  };

  const bookAppointment = async (startTime: string) => {
    try {
      // DEBUG: Log exactly what we are sending
      console.log("Attempting to book:", { serviceId: selectedService, startTime });

      await api.post('/appointments', { 
        serviceId: selectedService, 
        startTime: startTime // This is an ISO string from the slot logic
      });

      alert('✅ Appointment booked successfully!');
      fetchSlots(); // Refresh slots
    } catch (err: any) {
      // DEBUG: See exactly why it failed
      console.error("Booking Error Detail:", err.response?.data);
      alert(`❌ Booking failed: ${err.response?.data?.message || 'Unknown error'}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          <div className="bg-blue-600 p-8 text-white">
            <h1 className="text-3xl font-extrabold flex items-center gap-3">
              <Scissors size={32} /> Book Your Service
            </h1>
            <p className="mt-2 text-blue-100 text-lg">Select a service and find an available time slot below.</p>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Scissors size={16} /> 1. Select Service
                </label>
                <select 
                  onChange={e => setSelectedService(e.target.value)} 
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                >
                  <option value="">-- Choose a service --</option>
                  {services.map((s: any) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.duration} min)</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Calendar size={16} /> 2. Select Date
                </label>
                <input 
                  type="date" 
                  onChange={e => setDate(e.target.value)} 
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                />
              </div>
            </div>

            <button 
              onClick={fetchSlots}
              disabled={loading}
              className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all active:scale-95 disabled:bg-gray-400 mb-10 shadow-lg shadow-blue-100"
            >
              {loading ? 'Finding availability...' : 'Find Available Slots'}
            </button>

            {slots.length > 0 ? (
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <Clock size={20} className="text-blue-600" /> Available Time Slots
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {slots.map((slot: any, i) => (
                    <button 
                      key={i} 
                      onClick={() => bookAppointment(slot.start)}
                      className="group p-4 border-2 border-blue-50 bg-white rounded-2xl hover:border-blue-600 hover:bg-blue-50 transition-all text-center"
                    >
                      <span className="block text-lg font-bold text-gray-700 group-hover:text-blue-700">
                        {new Date(slot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold group-hover:text-blue-400">
                        Select Slot
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : date && !loading && (
              <div className="text-center py-10 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <AlertCircle className="mx-auto text-gray-400 mb-3" size={40} />
                <p className="text-gray-500 font-medium">No slots found for this date. Try another date or service.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}