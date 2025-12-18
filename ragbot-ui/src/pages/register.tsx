import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { FiMail, FiUser, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;

const registerValidationSchema = Yup.object({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  first_name: Yup.string()
    .min(1, 'First name is required')
    .max(100, 'Must be 100 characters or less')
    .required('First name is required'),
  middle_name: Yup.string()
    .max(100, 'Must be 100 characters or less')
    .nullable(),
  last_name: Yup.string()
    .min(1, 'Last name is required')
    .max(100, 'Must be 100 characters or less')
    .required('Last name is required'),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .required('Password is required'),
});

interface RegisterFormValues {
  email: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  password: string;
}

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const formik = useFormik<RegisterFormValues>({
    initialValues: {
      email: '',
      first_name: '',
      middle_name: '',
      last_name: '',
      password: '',
    },
    validationSchema: registerValidationSchema,
    onSubmit: async (values, { setSubmitting, setFieldError }) => {
      try {
        const payload = {
          ...values,
          middle_name: values?.middle_name?.trim() || null ,
        };

        const response = await fetch(`${API_URL}/auth/register/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials:'include',
          body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (response.ok) {
          toast.success('Account created successfully! Please log in.');
          navigate('/login', { replace: true });
        } else {
          if (result.error?.toLowerCase().includes('email')) {
            setFieldError('email', result.error);
          } else {
            toast.error(result.error || 'Registration failed. Please try again.');
          }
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
    <div className="register-page">
      <div className="register-page__container">
        <div className="register-page__header">
          <h1 className="register-page__title">Create an account</h1>
          <p className="register-page__subtitle">
            Already have an account?{' '}
            <a href="/login" className="register-page__login-link">
              Sign in
            </a>
          </p>
        </div>

        {}
        <form onSubmit={formik.handleSubmit} className="register-page__form" noValidate>
          {}
          <div className="register-page__input-group">
            <label htmlFor="first_name" className="register-page__label">
              First Name *
            </label>
            <div className="register-page__input-wrapper">
              <FiUser className="register-page__input-icon" />
              <input
                id="first_name"
                name="first_name"
                type="text"
                className="register-page__input"
                placeholder="John"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.first_name}
                disabled={formik.isSubmitting}
              />
            </div>
            {formik.touched.first_name && formik.errors.first_name && (
              <p className="register-page__error">{formik.errors.first_name}</p>
            )}
          </div>

          {}
          <div className="register-page__input-group">
            <label htmlFor="middle_name" className="register-page__label">
              Middle Name (Optional)
            </label>
            <div className="register-page__input-wrapper">
              <FiUser className="register-page__input-icon" />
              <input
                id="middle_name"
                name="middle_name"
                type="text"
                className="register-page__input"
                placeholder="Michael"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.middle_name ?? ''}
                disabled={formik.isSubmitting}
              />
            </div>
            {formik.touched.middle_name && formik.errors.middle_name && (
              <p className="register-page__error">{formik.errors.middle_name}</p>
            )}
          </div>

          {}
          <div className="register-page__input-group">
            <label htmlFor="last_name" className="register-page__label">
              Last Name *
            </label>
            <div className="register-page__input-wrapper">
              <FiUser className="register-page__input-icon" />
              <input
                id="last_name"
                name="last_name"
                type="text"
                className="register-page__input"
                placeholder="Doe"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.last_name}
                disabled={formik.isSubmitting}
              />
            </div>
            {formik.touched.last_name && formik.errors.last_name && (
              <p className="register-page__error">{formik.errors.last_name}</p>
            )}
          </div>

          {}
          <div className="register-page__input-group">
            <label htmlFor="email" className="register-page__label">
              Email *
            </label>
            <div className="register-page__input-wrapper">
              <FiMail className="register-page__input-icon" />
              <input
                id="email"
                name="email"
                type="email"
                className="register-page__input"
                placeholder="john.doe@example.com"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
                disabled={formik.isSubmitting}
              />
            </div>
            {formik.touched.email && formik.errors.email && (
              <p className="register-page__error">{formik.errors.email}</p>
            )}
          </div>

          {}
          <div className="register-page__input-group">
            <label htmlFor="password" className="register-page__label">
              Password *
            </label>
            <div className="register-page__input-wrapper">
              <FiLock className="register-page__input-icon" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="register-page__input"
                placeholder="••••••••"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                disabled={formik.isSubmitting}
              />
              <button
                type="button"
                className="register-page__toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={formik.isSubmitting}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="register-page__error">{formik.errors.password}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={formik.isSubmitting || !formik.isValid || !formik.dirty}
            className="register-page__submit-btn"
          >
            {formik.isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;