import React, { useState, useEffect, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Context from "../../Context";
import Loading from "../layout/Loading";
import { resourceConfig } from "../../resources/config";

const ResourceForm = ({ resource, mode }) => {

  const context = useContext(Context.Context);
  const authUser = context.authenticatedUser;
  const navigate = useNavigate();
  const { id } = useParams();

  const config = resourceConfig[resource];

  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(mode === "update");

  useEffect(() => {

    if (mode !== "update") return;

    context.data.getResource(resource, id, authUser.token)
      .then(data => {

        if (data.userid !== authUser.id) {
          navigate("/forbidden");
          return;
        }

        setFormData(data);
        setIsLoading(false);

      })
      .catch(() => navigate("/error"));

  }, [mode, resource, id, context.data, authUser.id, authUser.token, navigate]);


  const change = (e) => {

    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

  };


  const submit = async (e) => {

  e.preventDefault();

  try {

    const payload = {};

    config.fields.forEach(field => {
      payload[field.name] = formData[field.name];
    });

    // The API derives ownership from the JWT; no userid is sent from the client.

    let errors;

    if (mode === "create") {

      errors = await context.data.createResource(
        resource,
        payload,
        authUser.token
      );

    } else {

      errors = await context.data.updateResource(
        resource,
        id,
        payload,
        authUser.token
      );

    }

    if (errors?.length) {

      setErrors(errors);

    } else {

      navigate(`/${resource}`);

    }

  } catch (err) {

    console.error("Update/Create failed:", err);
    navigate("/error");

  }

};


  const cancel = () => navigate(`/${resource}`);


  if (isLoading) return <Loading />;


  return (

    <div className="max-w-2xl mx-auto p-6">

      <div className="bg-white rounded-lg shadow-md p-8">

        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {mode === "create"
            ? `Create ${config.title}`
            : `Update ${config.title}`}
        </h2>

        {errors.length > 0 && (

          <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-4">

            <h3 className="text-lg font-semibold text-red-700 mb-2">Validation Errors</h3>

            <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
              {errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>

          </div>

        )}

        <form onSubmit={submit} className="space-y-4">

          {config.fields.map(field => (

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
                type={field.type || "text"}
                value={
                  field.type === "date" && formData[field.name]
                    ? formData[field.name].split("T")[0]
                    : formData[field.name] || ""
                }
                onChange={change}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

          ))}

          <div className="flex flex-wrap gap-3 pt-2">

            <button
              className="py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700"
              type="submit"
            >
              {mode === "create" ? "Create" : "Update"} {config.title}
            </button>

            <button
              className="py-2 px-4 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
              type="button"
              onClick={cancel}
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>

  );

};

export default ResourceForm;