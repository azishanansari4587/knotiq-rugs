/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { submitContactForm } from "@/actions/contact";
import { trackEnhancedConversionLead } from "@/lib/conversions";
import PhoneNumber from "./PhoneNumber";
import { Country, State } from "country-state-city";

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Call server action
            const result = await submitContactForm(formData);

            if (result.success) {
                toast.success(result.message);

                // Google Enhanced Conversions: send normalized email/phone if marketing consent granted
                trackEnhancedConversionLead({
                    email: formData.email,
                    phone: formData.phone,
                    formName: "contact_inquiry",
                    countryCode: selectedCountryIso,
                    additionalParams: {
                        inquiry_type: formData.inquiryType || "General Inquiry",
                    },
                });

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

    // Reusable styles for consistency with Phase 1 Luxury Tokens
    const labelStyle = "block text-xs uppercase tracking-wider font-medium text-ink mb-2";
    const inputStyle = "w-full bg-surface-raised border border-line p-3.5 text-sm text-ink rounded-xs focus:outline-none focus:border-accent-navy focus:ring-1 focus:ring-accent-navy transition-colors placeholder:text-ink-muted/50 disabled:opacity-50 disabled:cursor-not-allowed";

    return (
        <form onSubmit={handleSubmit} data-clarity-mask="True" className="space-y-8">
            <div className="border-b border-line pb-4">
                <span className="text-eyebrow text-accent-terracotta block mb-1">Direct Consultation</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink tracking-tight">Send Us a Message</h2>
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
                        data-clarity-mask="True"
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
                        data-clarity-mask="True"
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
                    data-clarity-mask="True"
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
                        data-clarity-mask="True"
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

                {/* Local CSS to match Phase 1 luxury tokens */}
                <style jsx global>{`
                    .contact-phone-override .react-tel-input .form-control {
                    height: 52px !important;
                    width: 100% !important;
                    background-color: var(--surface-raised, #FAF7F2) !important;
                    border: 1px solid var(--line, #E2D9CB) !important;
                    border-radius: 2px !important;
                    color: var(--ink, #1F1B16) !important;
                    font-size: 14px !important;
                    transition: border-color 200ms !important;
                    }
                    
                    /* Focus State */
                    .contact-phone-override .react-tel-input .form-control:focus {
                    background-color: #ffffff !important;
                    border-color: var(--accent-navy, #1B2A41) !important;
                    box-shadow: none !important;
                    }

                    /* Flag Button Style */
                    .contact-phone-override .react-tel-input .flag-dropdown {
                    background-color: transparent !important;
                    border: 1px solid var(--line, #E2D9CB) !important;
                    border-right: none !important;
                    border-radius: 2px 0 0 2px !important;
                    }
                    .contact-phone-override .react-tel-input .form-control:focus + .flag-dropdown {
                    border-color: var(--accent-navy, #1B2A41) !important;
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
                    data-clarity-mask="True"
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
            <div className="pt-6 space-y-4">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group relative w-full sm:w-auto bg-accent-navy hover:bg-accent-navy-hover text-bg px-8 py-3.5 text-xs font-medium uppercase tracking-wider rounded-xs transition-colors flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                    <span>{isSubmitting ? "Dispatching..." : "Submit Inquiry"}</span>
                    {!isSubmitting && (
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    )}
                </button>
                <div className="flex items-start gap-2 text-xs text-ink-muted max-w-xl font-light">
                    <Lock className="w-3.5 h-3.5 text-accent-terracotta shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                        By submitting this inquiry, you confirm you are at least 18 years old and consent to Knotiq Rugs processing your contact details solely to respond to your request pursuant to our{" "}
                        <Link href="/privacy" className="underline font-medium text-ink hover:text-accent-terracotta">Privacy Policy</Link>. 
                        We never sell personal data or share your details with unauthorized third parties.
                    </p>
                </div>
            </div>
        </form>
    );
};

export default ContactForm;
