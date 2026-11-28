import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';


const Onboarding: React.FC = () => {
    const navigate = useNavigate();
    const [isLastSlide, setIsLastSlide] = useState(false);
    const swiperRef = useRef<SwiperType | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSlideChange = (swiper: SwiperType) => {
        setIsLastSlide(swiper.isEnd);
    };

    const handleNextClick = () => {
        if (isLastSlide) {
            navigate('/auth/onboarding2');
        } else if (swiperRef.current) {
            swiperRef.current.slideNext();
        }
    };

    const handlePrevClick = () => {
        if (swiperRef.current) {
            swiperRef.current.slidePrev();
        }
    };

    return (
        <div className="row gx-3 gx-lg-4 justify-content-center minheight-dynamic" style={{ '--mih-dynamic': 'calc(100vh - 145px - env(safe-area-inset-bottom) - env(safe-area-inset-top))' } as React.CSSProperties}>
            <div className="col-12 col-md-11 col-lg-10 col-xl-9 col-xxl-8 maxwidth-dynamic" style={{ '--mw-dynamic': '1000px' } as React.CSSProperties}>
                <div className="row gx-3 gx-lg-4 h-100 py-3 px-md-3 align-items-center">
                    <div className="col-12">
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-header">
                                <div className="row gx-3">
                                    <div className="col-auto">
                                        <img src={asset('assets/img/logo-512.png')} alt="" className="avatar avatar-30 rounded-circle" />
                                    </div>
                                    <div className="col align-self-center text-center">
                                        <h5>User Onboarding</h5>
                                    </div>
                                    <div className="col-auto">
                                        <Link to="/app/dashboard" className="btn btn-sm btn-link">Skip <i className="bi bi-arrow-right"></i></Link>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pb-0 overflow-hidden">
                                <Swiper
                                    modules={[Pagination]}
                                    spaceBetween={0}
                                    slidesPerView={1}
                                    allowTouchMove={false}
                                    onSwiper={(swiper) => {
                                        swiperRef.current = swiper;
                                        setIsLastSlide(swiper.isEnd);
                                    }}
                                    onSlideChange={handleSlideChange}
                                    pagination={{
                                        clickable: true,
                                        el: '.swiper-pagination',
                                    }}
                                    className="h-100 w-100"
                                >
                                    <SwiperSlide>
                                        <div className="row gx-3 gx-lg-4">
                                            <div className="col-12 col-md-6 text-center position-relative py-4">
                                                <img src={asset('assets/img/adminux/onboarding1.png')} alt="" className="mw-100 mb-3 mb-lg-4" />

                                                < div className="avatar avatar-120 coverimg rounded-circle position-absolute start-50 bottom-0 z-index-0" >
                                                    <input type="file" accept="image/*" id="userphotoonboarding" className="position-absolute h-100 w-100 opacity-0 z-index-1" />
                                                    <i className="bi bi-upload bg-theme-1 fs-5 avatar avatar-40 rounded-circle z-index-0"></i>
                                                    <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" id="journeyuserpic" />
                                                </div>
                                            </div>
                                            <div className="col-12 col-md-6 align-self-center py-5">
                                                <h4>Who is going to use this app?</h4>
                                                <p className="text-secondary mb-3 mb-lg-4">Please share your <b>Name</b> and <b>Photo</b> to display in application. This will be logged in user name wherever mentioned. This is just to make more intuitive communication with interface.</p>
                                                <form className="">
                                                    {/* Form elements */}
                                                    <div className="form-group mb-2 position-relative check-valid is-valid">
                                                        <div className="input-group input-group-lg">
                                                            <span className="input-group-text text-theme-1"><i className="bi bi-person-circle"></i></span>
                                                            <div className="form-floating">
                                                                <input type="text" placeholder="Username" value="Adminuiux" required className="form-control" id="usernamevalue" />
                                                                <label htmlFor="usernamevalue">Your good name</label>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide>
                                        <div className="row gx-3">
                                            <div className="col-12 col-md-6 text-center position-relative py-2">
                                                <img src={asset('assets/img/adminux/onboarding-2.png')} alt="" className="mw-100" />
                                            </div>
                                            <div className="col-12 col-md-6 align-self-center">
                                                <h4>What's your<br />Industries or Business Domain?</h4>
                                                <p className="text-secondary mb-3 mb-lg-4">
                                                    Selection of Industry or Business domain helps us to choose demo layout or formatting you would like as most of the preferences and based on market standard practices.
                                                </p>
                                                <div className="row gx-3" id="domain-select">
                                                    <div className="col-4">
                                                        <div className="card adminuiux-card selectable anyone active text-center mb-3" data-title="finance">
                                                            <div className="card-body">
                                                                <div className="avatar avatar-40 text-theme-1 fs-5 mb-2 rounded-circle">
                                                                    <i className="bi bi-coin"></i>
                                                                </div>
                                                                <p className="small text-secondary text-truncated">Finance</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-4">
                                                        <div className="card adminuiux-card text-center selectable anyone mb-3 " data-title="network">
                                                            <div className="card-body">
                                                                <div className="avatar avatar-40 text-theme-1 fs-5 mb-2 rounded-circle">
                                                                    <i className="bi bi-wifi"></i>
                                                                </div>
                                                                <p className="small text-secondary text-truncated">Network</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-4">
                                                        <div className="card adminuiux-card text-center selectable anyone mb-3 " data-title="social">
                                                            <div className="card-body">
                                                                <div className="avatar avatar-40 text-theme-1 fs-5 mb-2 rounded-circle">
                                                                    <i className="bi bi-people"></i>
                                                                </div>
                                                                <p className="small text-secondary text-truncated">Social</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-4">
                                                        <div className="card adminuiux-card text-center selectable anyone mb-3 " data-title="inventory">
                                                            <div className="card-body">
                                                                <div className="avatar avatar-40 text-theme-1 fs-5 mb-2 rounded-circle">
                                                                    <i className="bi bi-basket"></i>
                                                                </div>
                                                                <p className="small text-secondary text-truncated">Inventory</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-4">
                                                        <div className="card adminuiux-card text-center selectable anyone mb-3 " data-title="learning">
                                                            <div className="card-body">
                                                                <div className="avatar avatar-40 text-theme-1 fs-5 mb-2 rounded-circle">
                                                                    <i className="bi bi-book"></i>
                                                                </div>
                                                                <p className="small text-secondary text-truncated">Learing</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                    <SwiperSlide>
                                        <h4>Best brand color<br />It create identity as well as trust.</h4>
                                        <p className="text-secondary mb-3 mb-lg-4">
                                            Our template comes with Unlimited customized color scheme possibility. Here some color set are predefined to choose from.
                                        </p>
                                        <div className="row gx-3" id="theme-select">
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone active text-center mb-2" data-title="theme-blue">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-blue"></span>
                                                        </div>
                                                        <p className="text-secondary small">Blue</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-indigo">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-indigo"></span>
                                                        </div>
                                                        <p className="text-secondary small">Indigo</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-purple">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-purple"></span>
                                                        </div>
                                                        <p className="text-secondary small">Purple</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-pink">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-pink"></span>
                                                        </div>
                                                        <p className="text-secondary small">Pink</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-red">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-red"></span>
                                                        </div>
                                                        <p className="text-secondary small">Red</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-orange">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-orange"></span>
                                                        </div>
                                                        <p className="text-secondary small">Orange</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-yellow">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-yellow"></span>
                                                        </div>
                                                        <p className="text-secondary small">Yellow</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-green">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-green"></span>
                                                        </div>
                                                        <p className="text-secondary small">Green</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-teal">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-teal"></span>
                                                        </div>
                                                        <p className="text-secondary small">Teal</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-4 col-md-3 col-lg-2">
                                                <div className="card adminuiux-card selectable anyone text-center mb-3" data-title="theme-cyan">
                                                    <div className="card-body">
                                                        <div className="avatar avatar-30 rounded mb-2">
                                                            <span className="avatar avatar-40 bg-cyan"></span>
                                                        </div>
                                                        <p className="text-secondary small">Cyan</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row gx-3 gx-lg-4 align-items-center mb-3 mb-lg-4">
                                            <div className="col-auto">
                                                <div className="avatar avatar-70 my-3 text-center rounded bg-theme-1 p-1">
                                                    <img src={asset('assets/img/logo-512.png')} alt="" className="mw-100" id="companylogolight" />
                                                </div>
                                            </div>
                                            <div className="col">
                                                <div>
                                                    <label htmlFor="companylogolightinput" className="form-label">Upload company logo </label><br />
                                                    <input ref={fileInputRef} className="form-control d-none" accept="image/*" type="file" id="companylogolightinput" />
                                                    <button className="btn btn-theme" onClick={() => fileInputRef.current?.click()}><i className="bi bi-camera"></i> Upload</button>
                                                </div>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                </Swiper>

                            </div>
                            <div className="card-footer">
                                <div className="row gx-3 gx-lg-4 justify-content-between">
                                    <div className="col-auto">
                                        <button className="btn btn-theme btn-square btn-prev" onClick={handlePrevClick}><i className="bi bi-arrow-left"></i></button>
                                    </div>
                                    <div className="col-auto align-self-center">
                                        <div className="swiper-pagination line inline position-relative bottom-0"></div>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-theme btn-square btn-next" onClick={handleNextClick}><i className="bi bi-arrow-right"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default Onboarding;
