import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validateName, validateEmail, validatePassword } from '../../utils/validators';
import { useToast } from '../../contexts/ToastContext';

const Signup: React.FC = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [agree, setAgree] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const formErrors: Record<string, string> = {};
        const nameErr = validateName(name, 'Full Name');
        if (!nameErr.isValid) formErrors.name = nameErr.message;

        const emailErr = validateEmail(email);
        if (!emailErr.isValid) formErrors.email = emailErr.message;

        const passErr = validatePassword(password, 6);
        if (!passErr.isValid) formErrors.password = passErr.message;

        if (password!== confirmPassword) {
            formErrors.confirmPassword = 'Passwords do not match.';
        }
        if (!agree) {
            formErrors.agree = 'You must agree to the Terms & Conditions.';
        }

        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            showToast('Please fix validation errors before continuing.', 'error');
            return;
        }
        setErrors({});
        showToast('Account setup validated! Continuing onboarding...', 'success');
        navigate('/auth/onboarding');
    };

    return (
        <div className="row justify-content-center minheight-dynamic z-index-1 position-relative" style={{ '--mih-dynamic': 'calc(100vh - 135px)' } as React.CSSProperties}>
            <div className="col-12 col-md-8 col-xl-6">
                <div className="h-100 py-4 px-md-3">
                    <div className="row h-100 align-items-center justify-content-center mt-md-3">
                        <div className="col-12 col-sm-8 col-md-11 col-xl-11 col-xxl-10 login-box">
                            <form className="auth-form" onSubmit={handleSubmit}>
                                <div className="card adminuiux-card mb-2">
                                    <div className="card-body">
                                        <div className="text-center mb-4">
                                            <h2 className="mb-1 text-theme-1">Sign Up</h2>
                                            <p className="text-secondary">Create your account to get started</p>
                                        </div>
                                        <div className="form-floating mb-3">
                                            <input
                                                type="text"
                                                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                                id="fullname"
                                                placeholder="Enter your name"
                                                value={name}
                                                onChange={(e) => { setName(e.target.value); if (errors.name) setErrors({...errors, name: '' }); }}
                                                autoFocus
                                            />
                                            <label htmlFor="fullname">Full Name</label>
                                            {errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
                                        </div>
                                        <div className="form-floating mb-3">
                                            <input
                                                type="email"
                                                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                                id="emailadd"
                                                placeholder="Enter email address"
                                                value={email}
                                                onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({...errors, email: '' }); }}
                                            />
                                            <label htmlFor="emailadd">Email Address</label>
                                            {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
                                        </div>
                                        <div className="position-relative">
                                            <div className="form-floating mb-3">
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                                    id="passwd"
                                                    placeholder="Enter your password"
                                                    value={password}
                                                    onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors({...errors, password: '' }); }}
                                                />
                                                <label htmlFor="passwd">Password</label>
                                                {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
                                            </div>
                                            <button
                                                className="btn btn-square btn-link text-theme-1 position-absolute end-0 top-0 mt-2 me-2"
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                            </button>
                                        </div>
                                        <div className="position-relative">
                                            <div className="form-floating mb-3">
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                                    id="confirmpasswd"
                                                    placeholder="Confirm your password"
                                                    value={confirmPassword}
                                                    onChange={(e) => { setConfirmPassword(e.target.value); if (errors.confirmPassword) setErrors({...errors, confirmPassword: '' }); }}
                                                />
                                                <label htmlFor="confirmpasswd">Confirm Password</label>
                                                {errors.confirmPassword && <div className="invalid-feedback d-block">{errors.confirmPassword}</div>}
                                            </div>
                                            <button
                                                className="btn btn-square btn-link text-theme-1 position-absolute end-0 top-0 mt-2 me-2"
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                            >
                                                <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                            </button>
                                        </div>
                                        <div className="row gx-3 align-items-center mb-3">
                                            <div className="col">
                                                <div className="form-check">
                                                    <input
                                                        className={`form-check-input ${errors.agree ? 'is-invalid' : ''}`}
                                                        type="checkbox"
                                                        name="agree"
                                                        id="agree"
                                                        checked={agree}
                                                        onChange={(e) => { setAgree(e.target.checked); if (errors.agree) setErrors({...errors, agree: '' }); }}
                                                    />
                                                    <label className="form-check-label" htmlFor="agree">I agree to the <Link to="/terms" className="text-theme-1">Terms &amp; Conditions</Link></label>
                                                    {errors.agree && <div className="invalid-feedback d-block">{errors.agree}</div>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row gx-3 align-items-center mb-4">
                                            <div className="col">
                                                <button type="submit" className="btn btn-lg btn-theme w-100">Sign Up</button>
                                            </div>
                                            <div className="col">
                                                <Link to="/auth/signin" className="btn btn-lg btn-link w-100">Login <i className="bi bi-chevron-right"></i></Link>
                                            </div>
                                        </div>
                                        <div className="row gx-3 align-items-center mb-4">
                                            <div className="col">
                                                <hr className="my-0" />
                                            </div>
                                            <div className="col-auto">
                                                <p className="text-secondary small mb-0 fw-semibold">OR Continue with</p>
                                            </div>
                                            <div className="col">
                                                <hr className="my-0" />
                                            </div>
                                        </div>
                                        <div className="row gx-2 justify-content-center align-items-center">
                                            <div className="col-auto">
                                                <button className="btn btn-link text-start" type="button"><img src={asset('/assets/img/g-logo.png')} alt="" className="me-1 me-md-2" /> Google</button>
                                            </div>
                                            <div className="col-auto">
                                                <button className="btn btn-link text-start" type="button"><img src={asset('/assets/img/f-logo.png')} alt="" className="me-1 me-md-2" /> Facebook</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
