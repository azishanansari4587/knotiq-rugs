"use client";

import { useState } from "react";
import { X, MapPin, Calendar, Clock, Check, Loader2, ChevronRight } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner"; // Agar sonner nahi hai to alert use karlena

// Wahi Showroom data (Consistency ke liye)
const showrooms = [
  {
    id: 1,
    name: "Bengaluru Flagship",
    image: "https://images.unsplash.com/photo-1577416412292-747c6607f055?q=80&w=400&auto=format&fit=crop",
    address: "Indiranagar, Bengaluru"
  },
  {
    id: 2,
    name: "Mumbai Gallery",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=400&auto=format&fit=crop",
    address: "Colaba, Mumbai"
  },
  {
    id: 3,
    name: "Bhadohi Outlet",
    image: "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=400&auto=format&fit=crop",
    address: "Gopiganj, Bhadohi"
  },
];

export default function AppointmentModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1); // Step 1: Location, Step 2: Form
  const [selectedShowroom, setSelectedShowroom] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    date: "",
    time: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // --- FAKE API CALL (Yahan tu Server Action call karega) ---
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    setLoading(false);
    setIsOpen(false);
    toast.success("Appointment Confirmed! Our team will call you shortly.");
    
    // Reset
    setStep(1);
    setSelectedShowroom(null);
    setFormData({ name: "", phone: "", date: "", time: "" });
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-transparent text-white border border-white hover:bg-white hover:text-stone-900 text-lg px-8 py-4 rounded-md transition-all duration-300"
      >
        Schedule Private Viewing
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Modal Container */}
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px] animate-in zoom-in-95 duration-200">
        
        {/* LEFT SIDE: Visuals & Steps */}
        <div className="md:w-1/3 bg-stone-900 p-8 text-white flex flex-col justify-between relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <Image src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop" alt="pattern" fill className="object-cover" />
            </div>

            <div className="relative z-10">
                <h2 className="text-2xl font-serif mb-2">Book Your Visit</h2>
                <p className="text-stone-400 text-sm">Experience our collection in person with a dedicated rug specialist.</p>
            </div>

            {/* Step Indicators */}
            <div className="relative z-10 space-y-6 mt-8">
                <div className={`flex items-center gap-4 ${step >= 1 ? "text-white" : "text-stone-600"}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${step >= 1 ? "bg-white text-stone-900 border-white" : "border-stone-700"}`}>1</div>
                    <span className="font-medium">Select Boutique</span>
                </div>
                <div className={`h-8 w-[1px] bg-stone-700 ml-4`}></div>
                <div className={`flex items-center gap-4 ${step >= 2 ? "text-white" : "text-stone-600"}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${step >= 2 ? "bg-white text-stone-900 border-white" : "border-stone-700"}`}>2</div>
                    <span className="font-medium">Date & Details</span>
                </div>
            </div>

            <div className="mt-auto relative z-10">
                <p className="text-xs text-stone-500">Need help? Call +971 544829117</p>
            </div>
        </div>

        {/* RIGHT SIDE: Interactive Form */}
        <div className="md:w-2/3 bg-white p-8 relative">
            <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-2 hover:bg-stone-100 rounded-full transition-colors"
            >
                <X className="h-5 w-5 text-stone-500" />
            </button>

            {/* --- STEP 1: SELECT LOCATION --- */}
            {step === 1 && (
                <div className="h-full flex flex-col">
                    <h3 className="text-xl font-serif text-stone-900 mb-6">Where would you like to visit?</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto max-h-[300px] pr-2">
                        {showrooms.map((store) => (
                            <div 
                                key={store.id}
                                onClick={() => setSelectedShowroom(store.id)}
                                className={`cursor-pointer group relative rounded-xl border-2 overflow-hidden transition-all duration-300 ${selectedShowroom === store.id ? "border-stone-900 ring-1 ring-stone-900" : "border-transparent hover:border-stone-200"}`}
                            >
                                <div className="h-32 w-full relative">
                                    <Image src={store.image} alt={store.name} fill className="object-cover" />
                                    {/* Overlay on Selection */}
                                    {selectedShowroom === store.id && (
                                        <div className="absolute inset-0 bg-stone-900/40 flex items-center justify-center animate-in fade-in">
                                            <div className="bg-white rounded-full p-2">
                                                <Check className="h-4 w-4 text-stone-900" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="p-3 bg-stone-50">
                                    <p className="font-medium text-stone-900">{store.name}</p>
                                    <p className="text-xs text-stone-500 flex items-center gap-1 mt-1">
                                        <MapPin className="h-3 w-3" /> {store.address}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-auto pt-6 flex justify-end">
                        <button 
                            disabled={!selectedShowroom}
                            onClick={() => setStep(2)}
                            className="flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-stone-800 transition-all"
                        >
                            Next Step <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* --- STEP 2: DETAILS FORM --- */}
            {step === 2 && (
                <form onSubmit={handleSubmit} className="h-full flex flex-col">
                    <h3 className="text-xl font-serif text-stone-900 mb-6">Schedule Your Visit</h3>
                    
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                                    <Calendar className="h-4 w-4" /> Preferred Date
                                </label>
                                <input 
                                    type="date" 
                                    required
                                    className="w-full border border-stone-200 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-stone-900"
                                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                                    <Clock className="h-4 w-4" /> Preferred Time
                                </label>
                                <select 
                                    required
                                    className="w-full border border-stone-200 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-stone-900 bg-white"
                                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                                >
                                    <option value="">Select Time</option>
                                    <option value="11:00 AM">11:00 AM</option>
                                    <option value="01:00 PM">01:00 PM</option>
                                    <option value="03:00 PM">03:00 PM</option>
                                    <option value="05:00 PM">05:00 PM</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-stone-700">Full Name</label>
                            <input 
                                type="text" 
                                placeholder="John Doe"
                                required
                                className="w-full border border-stone-200 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-stone-900"
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-stone-700">Phone Number</label>
                            <input 
                                type="tel" 
                                placeholder="+971 54 482 9117"
                                required
                                className="w-full border border-stone-200 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-stone-900"
                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="mt-auto pt-6 flex justify-between items-center">
                        <button 
                            type="button"
                            onClick={() => setStep(1)}
                            className="text-stone-500 hover:text-stone-900 text-sm font-medium underline underline-offset-4"
                        >
                            Back to Selection
                        </button>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="bg-stone-900 text-white px-8 py-3 rounded-md hover:bg-stone-800 transition-all flex items-center gap-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Appointment"}
                        </button>
                    </div>
                </form>
            )}

        </div>
      </div>
    </div>
  );
}