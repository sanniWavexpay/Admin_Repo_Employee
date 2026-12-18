import React, { useState, useEffect, forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import dayjs from 'dayjs';
import "react-datepicker/dist/react-datepicker.css";

interface DateRangePickerProps {
    className?: string;
    onApply?: (start: dayjs.Dayjs | null, end: dayjs.Dayjs | null) => void;
    defaultAll?: boolean;
    value?: { start: string; end: string };
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({ className = '', onApply, defaultAll = false, value }) => {
    const [startDate, setStartDate] = useState<Date | null>(
        value?.start
            ? dayjs(value.start).startOf('day').toDate()
            : defaultAll
            ? null
            : dayjs().startOf('day').toDate()
    );
    const [endDate, setEndDate] = useState<Date | null>(
        value?.end
            ? dayjs(value.end).endOf('day').toDate()
            : defaultAll
            ? null
            : dayjs().endOf('day').toDate()
    );
    const [isOpen, setIsOpen] = useState(false);
    const [calendarKey, setCalendarKey] = useState(0);

    useEffect(() => {
        if (!value) return;
        if (!value.start && !value.end) {
            setStartDate(null);
            setEndDate(null);
        } else {
            if (value.start) setStartDate(dayjs(value.start).startOf('day').toDate());
            if (value.end) setEndDate(dayjs(value.end).endOf('day').toDate());
        }
    }, [value?.start, value?.end]);

    const handleDateChange = (dates: [Date | null, Date | null]) => {
        const [start, end] = dates;
        setStartDate(start);
        setEndDate(end);

        if (start && end) {
            if (onApply) {
                onApply(dayjs(start), dayjs(end));
            }
            setIsOpen(false);
        }
    };

    const handleRangeClick = (range: string) => {
        if (range === 'All Time') {
            setStartDate(null);
            setEndDate(null);
            setCalendarKey((k) => k + 1);
            if (onApply) onApply(null, null);
            setIsOpen(false);
            return;
        }

        let start = dayjs();
        let end = dayjs();

        switch (range) {
            case 'Today':
                start = dayjs().startOf('day');
                end = dayjs().endOf('day');
                break;
            case 'Yesterday':
                start = dayjs().subtract(1, 'day').startOf('day');
                end = dayjs().subtract(1, 'day').endOf('day');
                break;
            case 'Last 7 Days':
                start = dayjs().subtract(6, 'day').startOf('day');
                end = dayjs().endOf('day');
                break;
            case 'Last 30 Days':
                start = dayjs().subtract(29, 'day').startOf('day');
                end = dayjs().endOf('day');
                break;
            case 'This Month':
                start = dayjs().startOf('month');
                end = dayjs().endOf('month');
                break;
            case 'Last Month':
                start = dayjs().subtract(1, 'month').startOf('month');
                end = dayjs().subtract(1, 'month').endOf('month');
                break;
            case 'This Year':
                start = dayjs().startOf('year');
                end = dayjs().endOf('year');
                break;
        }

        setStartDate(start.toDate());
        setEndDate(end.toDate());
        setCalendarKey((k) => k + 1);

        if (onApply) {
            onApply(start, end);
        }
        setIsOpen(false);
    };

    const ranges = [
        'Today',
        'Yesterday',
        'Last 7 Days',
        'Last 30 Days',
        'This Month',
        'Last Month',
        'This Year',
        'All Time'
    ];

    // Custom Input Component
    const CustomInput = forwardRef<HTMLDivElement, any>(({ onClick }, ref) => (
        <div className={`input-group ${className}`} onClick={onClick} ref={ref}>
            <div className={`form-control bg-transparent`} style={{ minWidth: '210px', cursor: 'pointer' }}>
                <span>
                    {startDate && endDate
                        ? `${dayjs(startDate).format('DD/MM/YY')} - ${dayjs(endDate).format('DD/MM/YY')}`
                        : 'All Dates'}
                </span>
            </div>
            <i className="bi bi-calendar3 text-secondary input-group-text bg-transparent"></i>
        </div>
    ));

    // Custom Container to include Ranges
    const CalendarContainer = ({ className, children }: { className: string, children: React.ReactNode }) => {
        return (
            <div className={`card adminuiux-card d-flex overflow-hidden ${className}`}>
                <div className="card-body px-0 py-2" style={{ minWidth: '140px' }}>
                    <div className='row gx-0 flex-nowrap'>
                        <div className='col-auto d-flex flex-column'>
                            {ranges.map(range => (
                                <button
                                    key={range}
                                    className="btn btn-sm btn-link text-start mb-1"
                                    onClick={() => handleRangeClick(range)}
                                    style={{ fontSize: '0.875rem' }}
                                >
                                    {range}
                                </button>
                            ))}
                        </div>
                        <div className='col position-relative d-flex flex-nowrap'>{children}</div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="position-relative d-inline-block">
            <DatePicker
                key={calendarKey}
                open={isOpen}
                onInputClick={() => setIsOpen((prev) => !prev)}
                onClickOutside={() => setIsOpen(false)}
                selected={startDate}
                openToDate={startDate || new Date()}
                onChange={handleDateChange}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                monthsShown={2}
                customInput={<CustomInput />}
                calendarContainer={CalendarContainer}
                dateFormat="MMM d, yyyy"
                shouldCloseOnSelect={false}
                popperPlacement="bottom-end"
            />
        </div>
    );
};

export default DateRangePicker;
