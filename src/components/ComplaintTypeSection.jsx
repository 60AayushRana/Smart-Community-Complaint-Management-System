import { Link } from 'react-router-dom';

const complaintTypes = [
  {
    id: 'maintenance',
    name: 'Maintenance',
    description: 'Report issues with facilities, equipment, or infrastructure',
    icon: '🔧'
  },
  {
    id: 'security',
    name: 'Security',
    description: 'Report security concerns or suspicious activities',
    icon: '🛡️'
  },
  {
    id: 'noise',
    name: 'Noise',
    description: 'Report noise disturbances or violations',
    icon: '🔊'
  },
  {
    id: 'sanitation',
    name: 'Sanitation',
    description: 'Report cleanliness or waste management issues',
    icon: '🗑️'
  },
  {
    id: 'parking',
    name: 'Parking',
    description: 'Report parking violations or concerns',
    icon: '🅿️'
  },
  {
    id: 'other',
    name: 'Other',
    description: 'Report other community-related issues',
    icon: '📝'
  }
];

function ComplaintTypeSection() {
  return (
    <div className="bg-gray-50 py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            What type of complaint would you like to report?
          </h2>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Choose a category below to get started with your complaint. No login required to check the process.
          </p>
        </div>
        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2 lg:max-w-none lg:grid-cols-3">
          {complaintTypes.map((type) => (
            <div
              key={type.id}
              className="flex flex-col bg-white p-8 shadow-lg ring-1 ring-gray-200 rounded-xl hover:shadow-xl transition-shadow duration-300"
            >
              <div className="text-4xl mb-4">{type.icon}</div>
              <h3 className="text-lg font-semibold leading-8 tracking-tight text-gray-900">
                {type.name}
              </h3>
              <p className="mt-2 text-base leading-7 text-gray-600 flex-grow">
                {type.description}
              </p>
              <Link
                to={`/complaints/new?type=${type.id}`}
                className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Start Complaint
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ComplaintTypeSection;