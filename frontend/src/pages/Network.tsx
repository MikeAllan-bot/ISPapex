const Network: React.FC = () => {
  return (
    <div>
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Network Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage MikroTik routers and network infrastructure.
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <button className="btn btn-primary">
            + Add Router
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <p className="text-gray-500 text-center py-8">
            Network management interface coming soon...
          </p>
        </div>
      </div>
    </div>
  )
}

export default Network
