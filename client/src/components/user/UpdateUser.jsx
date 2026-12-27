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
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Update Profile</h2>

        {errors.length > 0 && (
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-4">
            <h3 className="text-lg font-semibold text-red-700 mb-2">Validation Errors</h3>
            <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
              {errors.map((error, i) => <li key={i}>{error}</li>)}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {FIELDS.map(field => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                {field.label}
              </label>
              <input
                id={field.name}
                name={field.name}
                type={field.type}
                value={user[field.name] || ''}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Update Profile
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="py-2 px-4 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateUser;
