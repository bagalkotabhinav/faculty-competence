import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FileDown, ArrowLeft } from "lucide-react";
import Context from "../../Context";
import Loading from "../layout/Loading";
import { resourceConfig } from "../../resources/config";

const ResourceReport = ({ resource }) => {

  const context = useContext(Context.Context);
  const authUser = context.authenticatedUser;
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const config = resourceConfig[resource];

  useEffect(() => {

    context.data.getResources(resource, authUser.token)
      .then(response => {
        // The API already scopes the list to the authenticated user.
        setItems(response);
        setIsLoading(false);
      })
      .catch(() => navigate("/error"));

  }, [resource, context.data, authUser.token, navigate]);

  if (isLoading) return <Loading />;

  return (

    <div className="mx-auto max-w-4xl px-4 py-8">

      {/* Toolbar — excluded from the printed/PDF output */}
      <div className="no-print mb-6 flex flex-wrap gap-2">
        <button onClick={() => window.print()} className="btn btn-primary">
          <FileDown className="h-4 w-4" />
          Download PDF
        </button>
        <button onClick={() => navigate(`/${resource}`)} className="btn btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <div className="card bg-white p-8 text-black print:border-0 print:shadow-none">

        <h1 className="mb-6 border-b border-slate-200 pb-4 text-center text-2xl font-semibold tracking-tight">
          {config.title} Report
        </h1>

        {items.length === 0 ? (

          <p className="text-center text-gray-600">No {config.plural.toLowerCase()} to report.</p>

        ) : (

          <table className="w-full border-collapse border border-gray-400 text-left text-sm">

            <thead className="bg-gray-100">
              <tr>
                {config.fields.map(field => (
                  <th key={field.name} className="border border-gray-400 px-3 py-2">
                    {field.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  {config.fields.map(field => (
                    <td key={field.name} className="border border-gray-400 px-3 py-2 align-top">
                      {field.type === "date"
                        ? new Date(item[field.name]).toLocaleDateString()
                        : item[field.name]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

          </table>

        )}

      </div>

    </div>

  );

};

export default ResourceReport;
