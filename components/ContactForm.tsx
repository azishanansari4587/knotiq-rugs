/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { submitContactForm } from "@/actions/contact";
import PhoneNumber from "./PhoneNumber";
import { Country, State, City } from "country-state-city";

const INQUIRY_TYPES = [
    "Customer Service Inquiry",
    "Sales Inquiry",
    "Media/press inquiry",
    "Social Media Collaboration Inquiry",
    "Other"
];

const HEAR_ABOUT_OPTIONS = [
    "Instagram - from Knotiq Rugs",
    "Instagram - from someone I follow",
    "Pinterest",
    "TikTok",
    "Sales Rep",
    "Social Media / Online",
    "Word of Mouth",
    "Other"
];

const ContactForm = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedCountryIso, setSelectedCountryIso] = useState("");
    const [selectedStateIso, setSelectedStateIso] = useState("");

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        companyName: "",
        phone: "",
        inquiryType: "",
        country: "",
        city: "",
        state: "",
        message: "",
        hearAboutUs: ""
    });

    // 1. Fetch all countries (memoized)
    const allCountries = useMemo(() => Country.getAllCountries(), []);

    // 2. Fetch states based on selected country
    const availableStates = useMemo(() => {
        if (!selectedCountryIso) return [];
        return State.getStatesOfCountry(selectedCountryIso) || [];
    }, [selectedCountryIso]);

    // 3. Fetch cities based on selected state (or country if state has no cities)
    const availableCities = useMemo(() => {
        if (!selectedCountryIso) return [];
        if (selectedStateIso) {
            return City.getCitiesOfState(selectedCountryIso, selectedStateIso) || [];
        }
        return City.getCitiesOfCountry(selectedCountryIso) || [];
    }, [selectedCountryIso, selectedStateIso]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const countryIso = e.target.value;
        const countryObj = allCountries.find(c => c.isoCode === countryIso);
        setSelectedCountryIso(countryIso);
        setSelectedStateIso("");
        setFormData(prev => ({
            ...prev,
            country: countryObj ? countryObj.name : "",
            state: "",
            city: ""
        }));
    };

    const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const stateCode = e.target.value;
        const stateObj = availableStates.find(s => s.isoCode === stateCode);
        setSelectedStateIso(stateCode);
        setFormData(prev => ({
            ...prev,
            state: stateObj ? stateObj.name : stateCode,
            city: ""
        }));
    };

    const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const cityName = e.target.value;
        setFormData(prev => ({
            ...prev,
            city: cityName
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Call server action
            const result = await submitContactForm(formData);

            if (result.success) {
                toast.success(result.message);
                // Reset form on success
                setSelectedCountryIso("");
                setSelectedStateIso("");
                setFormData({
                    firstName: "",
                    lastName: "",
                    email: "",
                    companyName: "",
                    phone: "",
                    inquiryType: "",
                    country: "",
                    city: "",
                    state: "",
                    message: "",
                    hearAboutUs: ""
                });
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("An unexpected error occurred. Please try again.");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Reusable styles for consistency
    const labelStyle = "block text-xs uppercase tracking-widest font-bold text-stone-500 mb-2";
    const inputStyle = "w-full bg-stone-50/50 border border-stone-200 p-4 text-stone-900 rounded-none focus:outline-none focus:border-stone-800 focus:bg-white transition-all duration-300 placeholder:text-stone-300 disabled:opacity-50 disabled:cursor-not-allowed";

    return (
        <form onSubmit={handleSubmit} className="space-y-10">
            <div className="border-b border-stone-100 pb-4">
                <h2 className="font-serif text-3xl font-normal text-stone-900">Send Us a Message</h2>
            </div>

            {/* Name Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="group">
                    <label htmlFor="firstName" className={labelStyle}>
                        First Name <span className="text-red-400">*</span>
                    </label>
                    <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        placeholder="Jane"
                        value={formData.firstName}
                        onChange={handleChange}
                        className={inputStyle}
                        disabled={isSubmitting}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="lastName" className={labelStyle}>
                        Last Name <span className="text-red-400">*</span>
                    </label>
                    <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={handleChange}
                        className={inputStyle}
                        disabled={isSubmitting}
                        required
                    />
                </div>
            </div>

            {/* Email */}
            <div>
                <label htmlFor="email" className={labelStyle}>
                    Email Address <span className="text-red-400">*</span>
                </label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="jane@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputStyle}
                    disabled={isSubmitting}
                    required
                />
            </div>

            {/* Company & Phone Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <label htmlFor="companyName" className={labelStyle}>
                        Company Name
                    </label>
                    <input
                        type="text"
                        id="companyName"
                        name="companyName"
                        placeholder="Studio Design Inc."
                        value={formData.companyName}
                        onChange={handleChange}
                        className={inputStyle}
                        disabled={isSubmitting}
                    />
                </div>
                {/* <div>
                    <label htmlFor="phone" className={labelStyle}>
                        Phone Number
                    </label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={handleChange}
                        className={inputStyle}
                        disabled={isSubmitting}
                    />
                </div> */}
                {/* Phone Number with Custom Override Styles */}
                <div>
                <label htmlFor="phone" className={labelStyle}>
                    Phone Number
                </label>
                
                {/* Wrapper Class for Local Styling */}
                <div className="contact-phone-override">
                    <PhoneNumber
                    value={formData.phone}
                    onChange={(e) => {
                        handleChange({
                        target: {
                            name: "phone",
                            value: e.target.value
                        }
                        } as any);
                    }}
                    className="w-full"
                    />
                </div>

                {/* Local CSS to force UI match without changing component */}
                <style jsx global>{`
                    .contact-phone-override .react-tel-input .form-control {
                    height: 58px !important; /* Matches p-4 padding */
                    width: 100% !important;
                    background-color: rgba(250, 250, 249, 0.5) !important; /* bg-stone-50/50 */
                    border: 1px solid #e7e5e4 !important; /* border-stone-200 */
                    border-radius: 0px !important;
                    color: #1c1917 !important; /* text-stone-900 */
                    font-size: 16px !important;
                    transition: all 300ms !important;
                    }
                    
                    /* Focus State */
                    .contact-phone-override .react-tel-input .form-control:focus {
                    background-color: #ffffff !important;
                    border-color: #1c1917 !important; /* focus:border-stone-800 */
                    box-shadow: none !important;
                    }

                    /* Flag Button Style */
                    .contact-phone-override .react-tel-input .flag-dropdown {
                    background-color: transparent !important;
                    border: 1px solid #e7e5e4 !important;
                    border-right: none !important;
                    border-radius: 0px !important;
                    }
                    .contact-phone-override .react-tel-input .form-control:focus + .flag-dropdown {
                    border-color: #1c1917 !important;
                    }
                `}</style>
                </div>
            </div>

            {/* Type of Inquiry */}
            <div>
                <label htmlFor="inquiryType" className={labelStyle}>
                    Type of Inquiry <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                    <select
                        id="inquiryType"
                        name="inquiryType"
                        value={formData.inquiryType}
                        onChange={handleChange}
                        className={`${inputStyle} appearance-none cursor-pointer`}
                        disabled={isSubmitting}
                        required
                    >
                        <option value="" disabled>Select a topic</option>
                        {INQUIRY_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                    {/* Custom chevron for select */}
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Country Selector */}
            <div>
                <label htmlFor="country" className={labelStyle}>
                    Country <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                    <select
                        id="country"
                        name="country"
                        value={selectedCountryIso}
                        onChange={handleCountryChange}
                        className={`${inputStyle} appearance-none cursor-pointer`}
                        disabled={isSubmitting}
                        required
                    >
                        <option value="" disabled>Select Country</option>
                        {allCountries.map(country => (
                            <option key={country.isoCode} value={country.isoCode}>
                                {country.flag} {country.name}
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* State & City Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* State/Province */}
                <div>
                    <label htmlFor="state" className={labelStyle}>
                        State / Province <span className="text-red-400">*</span>
                    </label>
                    {availableStates.length > 0 ? (
                        <div className="relative">
                            <select
                                id="state"
                                name="state"
                                value={selectedStateIso}
                                onChange={handleStateChange}
                                className={`${inputStyle} appearance-none cursor-pointer`}
                                disabled={isSubmitting || !selectedCountryIso}
                                required
                            >
                                <option value="" disabled>
                                    {!selectedCountryIso ? "Select Country First" : "Select State / Province"}
                                </option>
                                {availableStates.map(st => (
                                    <option key={st.isoCode} value={st.isoCode}>
                                        {st.name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                    ) : (
                        <input
                            type="text"
                            id="state"
                            name="state"
                            placeholder={!selectedCountryIso ? "Select Country First" : "State / Region / Province"}
                            value={formData.state}
                            onChange={handleChange}
                            className={inputStyle}
                            disabled={isSubmitting || !selectedCountryIso}
                            required
                        />
                    )}
                </div>

                {/* City */}
                <div>
                    <label htmlFor="city" className={labelStyle}>
                        City <span className="text-red-400">*</span>
                    </label>
                    {availableCities.length > 0 ? (
                        <div className="relative">
                            <select
                                id="city"
                                name="city"
                                value={formData.city}
                                onChange={handleCityChange}
                                className={`${inputStyle} appearance-none cursor-pointer`}
                                disabled={isSubmitting || !selectedCountryIso}
                                required
                            >
                                <option value="" disabled>
                                    {!selectedCountryIso ? "Select Country First" : "Select City"}
                                </option>
                                {availableCities.map((ct, idx) => (
                                    <option key={`${ct.name}-${idx}`} value={ct.name}>
                                        {ct.name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                    ) : (
                        <input
                            type="text"
                            id="city"
                            name="city"
                            placeholder={!selectedCountryIso ? "Select Country First" : "Enter City"}
                            value={formData.city}
                            onChange={handleChange}
                            className={inputStyle}
                            disabled={isSubmitting || !selectedCountryIso}
                            required
                        />
                    )}
                </div>
            </div>

            {/* Message */}
            <div>
                <label htmlFor="message" className={labelStyle}>
                    Message <span className="text-red-400">*</span>
                </label>
                <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={6}
                    className={inputStyle}
                    disabled={isSubmitting}
                    required
                    placeholder="How can we help you today?"
                />
            </div>

            {/* How did you hear about us */}
            <div>
                <label htmlFor="hearAboutUs" className={labelStyle}>
                    How did you hear about us?
                </label>
                <div className="relative">
                    <select
                        id="hearAboutUs"
                        name="hearAboutUs"
                        value={formData.hearAboutUs}
                        onChange={handleChange}
                        className={`${inputStyle} appearance-none cursor-pointer`}
                        disabled={isSubmitting}
                    >
                        <option value="" disabled>Select an option</option>
                        {HEAR_ABOUT_OPTIONS.map(option => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Submit Button & Consent */}
            <div className="pt-8 space-y-4">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group relative w-full md:w-auto bg-stone-900 text-white px-10 py-5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-2 transition-all duration-300 flex items-center justify-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span>{isSubmitting ? "Sending..." : "Submit Inquiry"}</span>
                    {!isSubmitting && (
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                    )}
                </button>
                <div className="flex items-start gap-2 text-xs text-stone-600 max-w-xl">
                    <Lock className="w-4 h-4 text-stone-400 flex-shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                        By submitting this inquiry, you confirm you are at least 18 years old and consent to Knotiq Rugs processing your contact details solely to respond to your request pursuant to our{" "}
                        <Link href="/privacy" className="underline font-medium text-stone-900 hover:text-stone-700">Privacy Policy</Link>. 
                        We never sell personal data or share your details with unauthorized third parties.
                    </p>
                </div>
            </div>
        </form>
    );
};

export default ContactForm;
