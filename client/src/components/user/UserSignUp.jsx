import React, { useState, useContext } from 'react';
import Context from '../../Context';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, GraduationCap } from 'lucide-react';

const UserSignUp = () => {
  const context = useContext(Context.Context);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    designation: '', firstName: '', lastName: '', affiliation: '',
    areasOfInterest: '', homepage: '', emailAddress: '', password: '',
  });
  const [errors, setErrors] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    context.data.createUser(form)
      .then((validationErrors) => {
        if (validationErrors.length) {
          setErrors(validationErrors);
        } else {
          context.actions.signIn(form.emailAddress, form.password).then(() => navigate('/'));
        }
      })
      .catch((error) => {
        console.error(error);
        navigate('/error');
      });
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl animate-fade-in-up">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md">
            <GraduationCap className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Start managing your faculty competence profile</p>
        </div>

        <div className="card p-6 sm:p-8">
          {errors.length ? (
            <div className="errors">
              <h3 className="errors-title">Please fix the following:</h3>
              <ul className="errors-list">
                {errors.map((error, i) => <li key={i}>{error}</li>)}
              </ul>
            </div>
          ) : null}

          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="label">First Name</label>
                <input id="firstName" name="firstName" type="text" value={form.firstName} onChange={onChange} required className="input" placeholder="Jane" />
              </div>
              <div>
                <label htmlFor="lastName" className="label">Last Name</label>
                <input id="lastName" name="lastName" type="text" value={form.lastName} onChange={onChange} required className="input" placeholder="Doe" />
              </div>
            </div>

            <div>
              <label htmlFor="designation" className="label">Designation</label>
              <input id="designation" name="designation" type="text" value={form.designation} onChange={onChange} required className="input" placeholder="e.g. Associate Professor" />
            </div>

            <div>
              <label htmlFor="affiliation" className="label">Affiliation</label>
              <input id="affiliation" name="affiliation" type="text" value={form.affiliation} onChange={onChange} required className="input" placeholder="e.g. Dept. of ISE, RVCE" />
            </div>

            <div>
              <label htmlFor="areasOfInterest" className="label">Areas of Interest</label>
              <input id="areasOfInterest" name="areasOfInterest" type="text" value={form.areasOfInterest} onChange={onChange} required className="input" placeholder="Natural Language Processing, Cyber Security" />
            </div>

            <div>
              <label htmlFor="homepage" className="label">Homepage</label>
              <input id="homepage" name="homepage" type="url" value={form.homepage} onChange={onChange} required className="input" placeholder="https://www.rvce.edu.in/jane-doe" />
            </div>

            <div>
              <label htmlFor="emailAddress" className="label">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                <input id="emailAddress" name="emailAddress" type="email" value={form.emailAddress} onChange={onChange} required className="input pl-10" placeholder="you@university.edu" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={onChange}
                  required
                  className="input pl-10 pr-10"
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full">Create account</button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/signin" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default UserSignUp;
