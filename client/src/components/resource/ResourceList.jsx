import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Plus, FileDown, Inbox } from "lucide-react";
import Context from "../../Context";
import Loading from "../layout/Loading";
import { resourceConfig } from "../../resources/config";

const ResourceList = ({ resource }) => {

  const context = useContext(Context.Context);
  const authUser = context.authenticatedUser;
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const config = resourceConfig[resource];

  useEffect(() => {

    if (!authUser?.token) return;

    context.data.getResources(resource, authUser.token)
      .then(response => {
        // The API already returns only the authenticated user's records.
        setItems(response);
        setIsLoading(false);
      })
      .catch(error => {
        console.error(error);
        navigate("/error");
      });
    document.title = `${config.plural} | FCMS`;
  }, [resource, context.data, authUser.id, authUser.token, config.plural, navigate]);

  if (isLoading) return <Loading />;

  return (

    <div className="page animate-fade-in-up">

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title">{config.plural}</h1>
          <p className="page-subtitle">
            {items.length} {items.length === 1 ? "record" : "records"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/${resource}/create`} className="btn btn-primary">
            <Plus className="h-4 w-4" />
            New {config.title}
          </Link>
          <Link to={`/${resource}/report`} className="btn btn-secondary">
            <FileDown className="h-4 w-4" />
            Generate Report
          </Link>
        </div>
      </div>

      {items.length === 0 ? (

        <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
            <Inbox className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">No {config.plural.toLowerCase()} yet</h2>
          <p className="mt-1 text-sm text-slate-500">Get started by adding your first {config.title.toLowerCase()}.</p>
          <Link to={`/${resource}/create`} className="btn btn-primary mt-5">
            <Plus className="h-4 w-4" />
            New {config.title}
          </Link>
        </div>

      ) : (

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {config.tableFields.map(field => (
                    <th
                      key={field.name}
                      className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {field.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map(item => {

                  const openItem = () => navigate(`/${resource}/${item.id}`);

                  return (
                    <tr
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`View ${item.title}`}
                      className="cursor-pointer transition-colors hover:bg-brand-50/60 focus:outline-none focus-visible:bg-brand-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
                      onClick={openItem}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openItem();
                        }
                      }}
                    >
                      {config.tableFields.map((field, i) => (
                        <td
                          key={field.name}
                          className={`px-6 py-4 text-sm ${i === 0 ? "font-medium text-slate-900" : "text-slate-600"}`}
                        >
                          {field.type === "date"
                            ? new Date(item[field.name]).toLocaleDateString()
                            : item[field.name]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      )}

    </div>

  );

};

export default ResourceList;
