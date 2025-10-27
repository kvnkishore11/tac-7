import { useState, useEffect } from 'react';
import { useKanbanStore } from '../stores/kanbanStore';
import { Folder, FolderOpen, CheckCircle, XCircle, Plus, FileText, Wifi, WifiOff, Settings } from 'lucide-react';
import ProjectPortConfiguration from './forms/ProjectPortConfiguration';
import dataMigration from '../utils/dataMigration';

const ProjectSelector = () => {
  const {
    availableProjects,
    selectProject,
    addProject,
    setError,
    setLoading,
    getProjectNotificationConfig,
    setProjectNotificationConfig,
    getProjectNotificationStatus,
    updateProjectNotificationStatus,
  } = useKanbanStore();

  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectPath, setNewProjectPath] = useState('');
  const [validationStatus, setValidationStatus] = useState(null);
  const [showNotificationConfig, setShowNotificationConfig] = useState(null); // projectId or null
  const [notificationStatuses, setNotificationStatuses] = useState({});
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [dummyProjectsDetected, setDummyProjectsDetected] = useState([]);


  // Filter out dummy projects and load notification statuses
  useEffect(() => {
    if (availableProjects.length > 0) {
      // Use data migration utility to detect and filter dummy projects
      const { dummyProjects, realProjects } = dataMigration.detectDummyProjects(availableProjects);

      setFilteredProjects(realProjects);
      setDummyProjectsDetected(dummyProjects);

      // Log if dummy projects were found
      if (dummyProjects.length > 0) {
        console.warn(`ProjectSelector: Found ${dummyProjects.length} dummy projects that will be hidden:`,
          dummyProjects.map(p => p.name || 'Unnamed')
        );
      }

      // Load notification statuses for real projects only
      const statuses = {};
      realProjects.forEach(project => {
        statuses[project.id] = getProjectNotificationStatus(project.id);
      });
      setNotificationStatuses(statuses);
    } else {
      setFilteredProjects([]);
      setDummyProjectsDetected([]);
      setNotificationStatuses({});
    }
  }, [availableProjects, getProjectNotificationStatus]);

  // Helper functions for notification management
  const handleNotificationConfigChange = (projectId, config) => {
    setProjectNotificationConfig(projectId, config);
  };

  const handleNotificationStatusChange = (projectId, status, error = null) => {
    const statusUpdate = { status, error, lastUpdated: new Date().toISOString() };
    updateProjectNotificationStatus(projectId, statusUpdate);

    setNotificationStatuses(prev => ({
      ...prev,
      [projectId]: { ...prev[projectId], ...statusUpdate }
    }));
  };

  const getNotificationStatusIcon = (projectId) => {
    const status = notificationStatuses[projectId];
    const config = getProjectNotificationConfig(projectId);

    if (!config?.enabled) {
      return <WifiOff className="h-4 w-4 text-gray-400" title="Notifications disabled" />;
    }

    if (!config?.port) {
      return <WifiOff className="h-4 w-4 text-yellow-500" title="No port configured" />;
    }

    switch (status?.status) {
      case 'connected':
        return <Wifi className="h-4 w-4 text-green-500" title="Connected to project" />;
      case 'connecting':
        return <Wifi className="h-4 w-4 text-blue-500 animate-pulse" title="Connecting..." />;
      case 'error':
        return <WifiOff className="h-4 w-4 text-red-500" title={`Error: ${status.error}`} />;
      default:
        return <WifiOff className="h-4 w-4 text-gray-500" title="Disconnected" />;
    }
  };

  const validateProject = (path) => {
    // Simulate project validation
    setLoading(true);

    setTimeout(() => {
      const isValid = Math.random() > 0.1; // 90% chance of being valid - simplified validation

      setValidationStatus({
        isValid,
        path,
      });

      setLoading(false);
    }, 1000);
  };

  const handleSelectProject = (project) => {
    // Check if project is valid for ADW workflows
    if (!project.isValid) {
      setError('Selected project is not valid for ADW workflows');
      return;
    }

    // Additional safeguard: Check if project is a dummy project
    if (dataMigration.isDummyProject(project)) {
      setError('Cannot select demo/dummy projects. Please select a real project.');
      console.warn('Attempted to select dummy project:', project);
      return;
    }

    selectProject(project);
  };

  const handleAddNewProject = () => {
    if (!newProjectPath.trim()) {
      setError('Please enter a valid project path');
      return;
    }

    if (validationStatus && validationStatus.isValid) {
      const newProject = {
        id: `project-${Date.now()}`,
        name: newProjectPath.split('/').pop() || 'New Project',
        path: newProjectPath,
        isValid: true,
        description: 'Recently added project with dynamic ADW support',
        lastModified: new Date().toISOString(),
      };

      // Safeguard: Check if the new project appears to be a dummy project
      if (dataMigration.isDummyProject(newProject)) {
        setError('Cannot add demo/dummy projects. Please use a real project path that doesn\'t contain demo, test, sample, or similar keywords.');
        console.warn('Attempted to add dummy project:', newProject);
        return;
      }

      addProject(newProject);
      selectProject(newProject);

      // Reset form
      setNewProjectPath('');
      setValidationStatus(null);
      setShowNewProject(false);
    } else {
      setError('Please validate the project first');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <FolderOpen className="h-16 w-16 text-primary-600 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Select a Project
        </h1>
        <p className="text-lg text-gray-600">
          Choose any project for AI-driven development workflows
        </p>
      </div>

      {/* Dummy Projects Warning */}
      {dummyProjectsDetected.length > 0 && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <XCircle className="h-5 w-5 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">
              {dummyProjectsDetected.length} demo/dummy project{dummyProjectsDetected.length !== 1 ? 's' : ''} hidden
            </span>
          </div>
          <p className="text-xs text-yellow-700 mt-1">
            Demo and test projects have been automatically filtered out to prevent data conflicts.
          </p>
        </div>
      )}

      {/* Recent Projects */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Projects</h2>
        {filteredProjects.length === 0 && availableProjects.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No projects available. Add a new project to get started.</p>
          </div>
        )}
        {filteredProjects.length === 0 && availableProjects.length > 0 && (
          <div className="text-center py-12 text-gray-500">
            <XCircle className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
            <p>All projects appear to be demo/test projects and have been hidden.</p>
            <p className="text-sm mt-2">Add a real project to continue.</p>
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className={`card cursor-pointer transition-all hover:shadow-md ${
                project.isValid
                  ? 'hover:border-primary-300'
                  : 'opacity-75 hover:border-red-300'
              }`}
              onClick={() => handleSelectProject(project)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Folder className={`h-5 w-5 ${
                    project.isValid ? 'text-primary-600' : 'text-gray-400'
                  }`} />
                  <h3 className="font-medium text-gray-900">{project.name}</h3>
                </div>
                <div className="flex items-center space-x-2">
                  {getNotificationStatusIcon(project.id)}
                  {project.isValid ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-3">{project.description}</p>

              <div className="space-y-2">
                <div className="text-xs text-gray-500">
                  {project.path}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-xs text-green-600">
                      <span>✓ ADW Compatible</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowNotificationConfig(
                          showNotificationConfig === project.id ? null : project.id
                        );
                      }}
                      className="text-xs text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                      title="Configure notifications"
                    >
                      <Settings className="h-3 w-3" />
                      <span>Notifications</span>
                    </button>
                  </div>

                  <span className="text-xs text-gray-500">
                    {formatDate(project.lastModified)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Project Notification Configuration */}
        {showNotificationConfig && (
          <div className="mt-6">
            <ProjectPortConfiguration
              project={filteredProjects.find(p => p.id === showNotificationConfig)}
              onConfigurationChange={(config) => handleNotificationConfigChange(showNotificationConfig, config)}
              onConnectionStatusChange={(status, error) => handleNotificationStatusChange(showNotificationConfig, status, error)}
              initialConfig={getProjectNotificationConfig(showNotificationConfig)}
              showAdvanced={false}
            />
          </div>
        )}
      </div>

      {/* Add New Project */}
      <div className="border-t border-gray-200 pt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Add New Project</h2>
          <button
            onClick={() => setShowNewProject(!showNewProject)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Browse</span>
          </button>
        </div>

        {showNewProject && (
          <div className="card max-w-2xl">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Path
                </label>
                <input
                  type="text"
                  value={newProjectPath}
                  onChange={(e) => setNewProjectPath(e.target.value)}
                  placeholder="/path/to/your/project"
                  className="input-field"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Enter the full path to your project directory
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => validateProject(newProjectPath)}
                  className="btn-secondary"
                  disabled={!newProjectPath.trim()}
                >
                  Validate Project
                </button>

                {validationStatus && (
                  <button
                    onClick={handleAddNewProject}
                    className="btn-primary"
                    disabled={!validationStatus.isValid}
                  >
                    Add Project
                  </button>
                )}
              </div>

              {validationStatus && (
                <div className={`p-4 rounded-md ${
                  validationStatus.isValid
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}>
                  <div className="flex items-center space-x-2 mb-2">
                    {validationStatus.isValid ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <span className={`font-medium ${
                      validationStatus.isValid ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {validationStatus.isValid
                        ? 'Project is ready for ADW workflows'
                        : 'Project validation failed'
                      }
                    </span>
                  </div>

                  {validationStatus.isValid && (
                    <div className="text-sm text-green-700">
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 rounded-full bg-green-500"></div>
                        <span>Dynamic ADW workflows will be created as needed</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Help Section */}
      <div className="mt-12 bg-blue-50 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <FileText className="h-6 w-6 text-blue-600 mt-1" />
          <div>
            <h3 className="font-medium text-blue-900 mb-2">
              ADW Workflow Features
            </h3>
            <div className="text-sm text-blue-800 space-y-1">
              <p>• <strong>Dynamic Workflows:</strong> ADW configurations created automatically for each task</p>
              <p>• <strong>Real-time Notifications:</strong> Send ticket updates to your running development server</p>
              <p>• <strong>Auto-discovery:</strong> Automatically finds development servers on common ports</p>
              <p>• <strong>No Setup Required:</strong> Works with any project directory structure</p>
              <p>• <strong>Isolated Execution:</strong> Each workflow runs in its own worktree environment</p>
              <p>• <strong>AI-Driven Development:</strong> Automated planning, building, testing, and deployment</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectSelector;