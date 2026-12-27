import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Context from '../../Context';
import Loading from '../layout/Loading';

const FIELDS = [
  { name: 'designation', label: 'Designation', type: 'text', placeholder: 'Enter designation' },
  { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'Enter first name' },
  { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Enter last name' },
  { name: 'emailAddress', label: 'Email Address', type: 'email', placeholder: 'Enter email address' },
  { name: 'affiliation', label: 'Affiliation', type: 'text', placeholder: 'Enter affiliation' },
  { name: 'areasOfInterest', label: 'Areas of Interest', type: 'text', placeholder: 'Enter areas of interest' },
  { name: 'homepage', label: 'Homepage', type: 'url', placeholder: 'Enter homepage URL' },
  { name: 'password', label: 'Password', type: 'password', placeholder: 'Leave blank to keep current password' },
];

const UpdateUser = () => {
  const context = useContext(Context.Context);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState({
    designation: '', firstName: '', lastName: '', affiliation: '',
    areasOfInterest: '', homepage: '', emailAddress: '', password: '',
  });
  const [errors, setErrors] = useState([]);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { authenticatedUser, data } = context;
        const response = await data.getUser(authenticatedUser.token);

        if (response.id === parseInt(id, 10)) {
          setUser({ ...response, password: '' });
        } else {
          navigate('/forbidden');
        }
      } catch (error) {
        console.error('Error fetching user data', error);
        navigate('/error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [context, id, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setUser(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const { authenticatedUser, data } = context;
      const response = await data.updateUser(id, user, authenticatedUser.token);

      if (response.length) {
        setErrors(response);
      } else {
        const { password, ...profile } = user;
        context.actions.updateAuthenticatedUser({ ...authenticatedUser, ...profile });
        navigate('/');
      }
    } catch (error) {
      console.error('Error updating user', error);
      navigate('/error');
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    navigate('/');
  };

  if (isLoading) return <Loading />;

  return (
    <div className="page-narrow animate-fade-in-up">
      <div className="mb-6">
        <h1 className="page-title">Update Profile</h1>
        <p className="page-subtitle">Keep your faculty details up to date.</p>
      </div>

      <div className="card p-6 sm:p-8">
        {errors.length > 0 && (
          <div className="errors">
            <h3 className="errors-title">Please fix the following:</h3>
            <ul className="errors-list">
              {errors.map((error, i) => <li key={i}>{error}</li>)}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            {FIELDS.map(field => {
              const isWide = field.name === 'areasOfInterest' || field.name === 'homepage';
              return (
                <div key={field.name} className={isWide ? 'sm:col-span-2' : ''}>
                  <label htmlFor={field.name} className="label">{field.label}</label>
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={user[field.name] || ''}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className="input"
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <button type="submit" className="btn btn-primary">Save changes</button>
            <button type="button" onClick={handleCancel} className="btn btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateUser;
