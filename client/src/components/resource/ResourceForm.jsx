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

    <div className="page-narrow animate-fade-in-up">

      <div className="mb-6">
        <h1 className="page-title">
          {mode === "create" ? `New ${config.title}` : `Edit ${config.title}`}
        </h1>
        <p className="page-subtitle">
          {mode === "create"
            ? `Add a new ${config.title.toLowerCase()} to your profile.`
            : `Update the details of this ${config.title.toLowerCase()}.`}
        </p>
      </div>

      <div className="card p-6 sm:p-8">

        {errors.length > 0 && (
          <div className="errors">
            <h3 className="errors-title">Please fix the following:</h3>
            <ul className="errors-list">
              {errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </div>
        )}

        <form onSubmit={submit}>

          <div className="grid gap-5 sm:grid-cols-2">
            {config.fields.map(field => {
              const isWide = field.name === "title" || field.name === "description";
              return (
                <div key={field.name} className={isWide ? "sm:col-span-2" : ""}>
                  <label htmlFor={field.name} className="label">{field.label}</label>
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
                    className="input"
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <button className="btn btn-primary" type="submit">
              {mode === "create" ? `Create ${config.title}` : "Save changes"}
            </button>
            <button className="btn btn-secondary" type="button" onClick={cancel}>
              Cancel
            </button>
          </div>

        </form>

      </div>

    </div>

  );

};

export default ResourceForm;