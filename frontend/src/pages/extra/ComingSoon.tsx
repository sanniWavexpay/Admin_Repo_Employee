import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const ComingSoon: React.FC = () => {
    const [days, setDays] = useState(0);
    const [hours, setHours] = useState(0);
    const [minutes, setMinutes] = useState(0);
    const [seconds, setSeconds] = useState(0);
    const [countdownFinished, setCountdownFinished] = useState(false);
    const finishedMessage = "Our website is live.";

    useEffect(() => {
        const countDownDate = new Date("October 7, 2026 18:32:25").getTime();

        const intervalId = setInterval(() => {
            const now = new Date().getTime();
            const distance = countDownDate - now;

            if (distance < 0) {
                clearInterval(intervalId);
                setCountdownFinished(true);
            } else {
                setDays(Math.floor(distance / (1000 * 60 * 60 * 24)));
                setHours(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
                setMinutes(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)));
                setSeconds(Math.floor((distance % (1000 * 60)) / 1000));
            }
        }, 1000);

        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="container">
            <div className="auth-wrapper">
                {/*Page body*/}
                <div className="coverimg h-100 w-100 top-0 start-0 position-absolute z-index-0 blur-overlay blur-theme">
                    <img src={asset('/assets/img/adminux/comingsoon.jpg')} alt="" />
                </div>
                {/* center wrap */}
                <div className="row justify-content-center align-items-center minheight-dynamic position-relative z-index-1" style={{ '--mih-dynamic': 'calc(100vh - 135px)' } as React.CSSProperties}>
                    <div className="col-11 col-sm-8 col-lg-6 col-xxl-5 text-white">
                        <div className="mb-3 mb-lg-4 text-center">
                            <h1>We're coming soon...</h1>
                            <h4 className="">We are at the edge of our final release.</h4>
                        </div>
                        {!countdownFinished && (
                            <div className="row gx-4 gx-lg-5 align-items-center justify-content-center text-center mb-3 mb-lg-4">
                                <div className="col col-md-auto">
                                    <span id="days" className="fw-bold h1">{days}</span>
                                    <br />
                                    <small className="opacity-50">Days</small>
                                </div>
                                <div className="col col-md-auto">
                                    <span id="hrs" className="fw-bold h1">{hours}</span>
                                    <br />
                                    <small className="opacity-50">Hours</small>
                                </div>
                                <div className="col col-md-auto">
                                    <span id="min" className="fw-bold h1">{minutes}</span>
                                    <br />
                                    <small className="opacity-50">Min</small>
                                </div>
                                <div className="col col-md-auto">
                                    <span id="sec" className="fw-bold h1">{seconds}</span>
                                    <br />
                                    <small className="opacity-50">Sec</small>
                                </div>
                            </div>
                        )}
                        {countdownFinished && (
                            <p id="endtimer" className="mt-lg-4">{finishedMessage}</p>
                        )}

                        {/* subscription */}
                        <div className="input-group maxwidth-300 mb-3 mx-auto">
                            <input type="text" className="form-control" placeholder="Your email address" />
                            <button className="btn btn-theme" type="button">Subscribe</button>
                        </div>
                        <h5 className="mb-1 text-center">Subscribe for our newsletter</h5>
                        <p className="opacity-75 text-center">You will get an email with steps and verification.</p>

                        {/* social links */}
                        <div className="mb-3 text-center">
                            <Link to="/app/dashboard" className="btn btn-square btn-link text-white rounded-circle" data-toggle="tooltip" title="Dashboard"><i className="bi bi-arrow-left"></i></Link>
                            <a className="btn btn-square btn-link text-white rounded-circle" target="_blank" rel="noreferrer"><i className="bi bi-facebook"></i></a>
                            <a className="btn btn-square btn-link text-white rounded-circle" target="_blank" rel="noreferrer"><i className="bi bi-twitter"></i></a>
                            <a className="btn btn-square btn-link text-white rounded-circle" target="_blank" rel="noreferrer"><i className="bi bi-instagram"></i></a>
                            <a className="btn btn-square btn-link text-white rounded-circle" target="_blank" rel="noreferrer"><i className="bi bi-linkedin"></i></a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ComingSoon;
