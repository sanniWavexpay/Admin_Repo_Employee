import React, { useState, forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import dayjs from 'dayjs';
import "react-datepicker/dist/react-datepicker.css";

interface SingleDatePickerProps {
    className?: string;
    onDateChange?: (date: Date) => void;
}

const SingleDatePicker: React.FC<SingleDatePickerProps> = ({ className = '', onDateChange }) => {
    const [startDate, setStartDate] = useState<Date | null>(new Date());

    const handleDateChange = (date: Date | null) => {
        setStartDate(date);
        if (date && onDateChange) {
            onDateChange(date);
        }
    };

    const handleTimeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const [hours, minutes] = e.target.value.split(':').map(Number);
        const newDate = new Date(startDate || new Date());
        newDate.setHours(hours);
        newDate.setMinutes(minutes);
        handleDateChange(newDate);
    };

    const times = [];
    for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 60; j += 15) {
            const hour = i.toString().padStart(2, '0');
            const minute = j.toString().padStart(2, '0');
            times.push(`${hour}:${minute}`);
        }
    }

    // Custom Input Component
    const CustomInput = forwardRef<HTMLDivElement, any>(({ onClick }, ref) => (
        <div className={`input-group ${className}`} onClick={onClick} ref={ref}>
            <div className={`form-control bg-transparent`} style={{ cursor: 'pointer' }}>
                <span>
                    {startDate ? dayjs(startDate).format('MMM D, YYYY h:mm A') : 'Select Date & Time'}
                </span>
            </div>
            <span className="input-group-text text-theme-1 bg-transparent"><i className="bi bi-calendar-event"></i></span>
        </div>
    ));

    return (
        <div className="position-relative w-100">
            <DatePicker
                selected={startDate}
                onChange={handleDateChange}
                customInput={<CustomInput />}
                dateFormat="MMM d, yyyy h:mm aa"
                popperPlacement="top-end"
                wrapperClassName="w-100"
            >
                <div className="p-2 border-top">
                    <select
                        className="form-select form-select-sm"
                        value={startDate ? dayjs(startDate).format('HH:mm') : '00:00'}
                        onChange={handleTimeChange}
                    >
                        {times.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
            </DatePicker>
        </div>
    );
};

export default SingleDatePicker;
