import { useState, useEffect } from 'react';

function Tabs({
  tabs,
  defaultTab = 0,
  onChange,
  variant = 'default', // 'default', 'pills', 'underline'
  fullWidth = false,
  className = '',
}) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const handleTabClick = (index) => {
    setActiveTab(index);
    if (onChange) {
      onChange(index);
    }
  };

  // Determine tab styles based on variant
  const getTabStyles = (index) => {
    const isActive = activeTab === index;
    
    switch (variant) {
      case 'pills':
        return `px-4 py-2 text-sm font-medium rounded-md ${isActive
          ? 'bg-primary text-white'
          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`;
      
      case 'underline':
        return `px-1 py-2 text-sm font-medium border-b-2 ${isActive
          ? 'border-primary text-primary'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`;
      
      case 'default':
      default:
        return `px-4 py-2 text-sm font-medium rounded-t-lg ${isActive
          ? 'bg-white text-primary border-l border-t border-r border-gray-200'
          : 'bg-gray-50 text-gray-500 hover:text-gray-700 hover:bg-gray-100 border border-gray-200'}`;
    }
  };

  return (
    <div className={className}>
      <div className={`border-b border-gray-200 ${variant === 'default' ? '-mb-px' : ''}`}>
        <nav className={`flex ${fullWidth ? 'w-full' : ''} ${variant === 'pills' ? 'space-x-2' : ''}`}>
          {tabs.map((tab, index) => (
            <button
              key={index}
              onClick={() => handleTabClick(index)}
              className={`${getTabStyles(index)} ${fullWidth ? 'flex-1 text-center' : ''}`}
              aria-current={activeTab === index ? 'page' : undefined}
              disabled={tab.disabled}
            >
              {tab.icon && (
                <span className="mr-2">{tab.icon}</span>
              )}
              {tab.label}
              {tab.count !== undefined && (
                <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${activeTab === index ? 'bg-white text-primary' : 'bg-gray-200 text-gray-600'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>
      <div className="py-4">
        {tabs[activeTab]?.content}
      </div>
    </div>
  );
}

export default Tabs;