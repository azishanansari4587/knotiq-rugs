import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import React from "react";

interface PhoneNumberProps {
  value: string;
  onChange: (event: { target: { value: string } }) => void;
  className?: string; // Optional custom class
}

const PhoneNumber: React.FC<PhoneNumberProps> = ({ value, onChange, className }) => {
  return (
    <div className={className} data-clarity-mask="True">
      <PhoneInput
        country={"us"}
        value={value}
        inputProps={{
          "data-clarity-mask": "True",
        }}
        onChange={(phone) => {
          // React Hook Form expects an event-like object or direct value
          // Since your interface expects target.value:
          onChange({ target: { value: phone } }); 
        }}
        // Styling to match your "Stone" theme
        containerStyle={{
          width: "100%",
          borderRadius: "0px", // Rounded-none
        }}
        inputStyle={{
          width: "100%",
          height: "48px", // Match your other inputs (h-12 = 48px)
          borderRadius: "0px", // Rounded-none
          borderColor: "#e7e5e4", // border-stone-200
          backgroundColor: "transparent",
          fontSize: "16px",
          paddingLeft: "48px", // Flag ke liye space
          color: "#1c1917", // text-stone-900
        }}
        buttonStyle={{
          borderRadius: "0px", // Rounded-none
          borderColor: "#e7e5e4", // border-stone-200
          backgroundColor: "transparent",
        }}
        dropdownStyle={{
          borderRadius: "0px",
          color: "#1c1917",
        }}
      />
    </div>
  );
};

export default PhoneNumber;