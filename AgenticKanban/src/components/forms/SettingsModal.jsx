import { useState, useEffect, useRef } from 'react';
import { useKanbanStore } from '../../stores/kanbanStore';
import { X, Settings, Bell, BellOff, Monitor } from 'lucide-react';
import ProjectPortConfiguration from './ProjectPortConfiguration';

const SettingsModal = ({ isOpen, onClose }) => {
  const {
    availableProjects,
    selectedProject,
    projectNotificationEnabled,
    toggleProjectNotifications,
    getProjectNotificationConfig,
    setProjectNotificationConfig,
  } = useKanbanStore();

  const [activeTab, setActiveTab] = useState('notifications');
  const modalRef = useRef(null);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Focus the modal for accessibility
      modalRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Handle notification config changes
  const handleNotificationConfigChange = (projectId, config) => {
    setProjectNotificationConfig(projectId, config);
  };

  if (!isOpen) return null;

  const tabs = [
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
    },
    {
      id: 'general',
      label: 'General',
      icon: Monitor,
    },
  ];

  return (
    <div className="modal-overlay fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        ref={modalRef}
        className="modal-content bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        tabIndex="-1"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Settings className="h-6 w-6 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Settings tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                >
                  <div className="flex items-center space-x-2">
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              {/* Global Notifications Toggle */}
              <div className="border-b border-gray-200 pb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Project Notifications</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Enable or disable WebSocket notifications for all projects
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={toggleProjectNotifications}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        projectNotificationEnabled ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                      aria-label={`${projectNotificationEnabled ? 'Disable' : 'Enable'} project notifications`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          projectNotificationEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    {projectNotificationEnabled ? (
                      <Bell className="h-5 w-5 text-green-600" />
                    ) : (
                      <BellOff className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Project-Specific Settings */}
              {projectNotificationEnabled && availableProjects.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Project-Specific Settings</h3>
                  <div className="space-y-6">
                    {availableProjects.map((project) => (
                      <div key={project.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-medium text-gray-900">{project.name}</h4>
                            <p className="text-sm text-gray-500">{project.path}</p>
                          </div>
                          {selectedProject?.id === project.id && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Current Project
                            </span>
                          )}
                        </div>
                        <ProjectPortConfiguration
                          project={project}
                          onConfigurationChange={(config) =>
                            handleNotificationConfigChange(project.id, config)
                          }
                          initialConfig={getProjectNotificationConfig(project.id)}
                          showAdvanced={true}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!projectNotificationEnabled && (
                <div className="text-center py-8">
                  <BellOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Notifications Disabled</h3>
                  <p className="text-gray-500 max-w-sm mx-auto">
                    Project notifications are currently disabled. Enable them above to configure project-specific settings.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">General Settings</h3>
                <div className="text-center py-8">
                  <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">Coming Soon</h4>
                  <p className="text-gray-500 max-w-sm mx-auto">
                    Additional application settings will be available here in future updates.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="btn-primary"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;