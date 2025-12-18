import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import {useAppContext} from "../contexts/app/AppContext";

const API_URL = import.meta.env.VITE_API_URL;


const loginValidationSchema = Yup.object({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(1, 'Password is required')
    .required('Password is required'),
});

interface LoginFormValues {
  email: string;
  password: string;
}

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const {dispatch} = useAppContext()

  const formik = useFormik<LoginFormValues>({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: loginValidationSchema,
    onSubmit: async (values, { setSubmitting, setFieldError }) => {
      try {
        const response = await fetch(`${API_URL}/auth/login/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials:'include',
          body: JSON.stringify(values),
        });

        const result = await response.json();

        if (response.ok) {
        dispatch({
        type: "LOGIN",
        payload: {
          userData: result.user,
        },
      });
          toast.success('Signed in successfully!');
          navigate('/chat', { replace: true });
        } else {
          setFieldError('password', result.error || 'Invalid email or password');
        }
      } catch (error) {
        toast.error('Network error. Please check your connection.');
          console.log(error)
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="login-page">
      <div className="login-page__container">
        <div className="login-page__header">
          <h1 className="login-page__title">Welcome back</h1>
          <p className="login-page__subtitle">
            Don’t have an account?{' '}
            <a href="/register" className="login-page__register-link">
              Create one
            </a>
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} className="login-page__form" noValidate>
          <div className="login-page__input-group">
            <label htmlFor="email" className="login-page__label">
              Email
            </label>
            <div className="login-page__input-wrapper">
              <FiMail className="login-page__input-icon" />
              <input
                id="email"
                name="email"
                type="email"
                className="login-page__input"
                placeholder="john.doe@example.com"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
                disabled={formik.isSubmitting}
              />
            </div>
            {formik.touched.email && formik.errors.email && (
              <p className="login-page__error">{formik.errors.email}</p>
            )}
          </div>

          <div className="login-page__input-group">
            <label htmlFor="password" className="login-page__label">
              Password
            </label>
            <div className="login-page__input-wrapper">
              <FiLock className="login-page__input-icon" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="login-page__input"
                placeholder="••••••••"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                disabled={formik.isSubmitting}
              />
              <button
                type="button"
                className="login-page__toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={formik.isSubmitting}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="login-page__error">{formik.errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="login-page__submit-btn"
          >
            {formik.isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;