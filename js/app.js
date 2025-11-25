// Main Application Controller
class App {
    constructor() {
        this.facultyManager = new FacultyManager();
        this.uiManager = new UIManager(this.facultyManager);
        this.currentUser = null; // { role: 'admin' | 'guest' }
        this.init();
    }

    // Initialize the application
    async init() {
        console.log('Initializing Faculty Connect App...');

        await this.facultyManager.loadFacultyData();
        this.setupEventListeners();
        this.setupRealtimeUpdates();

        // Start in login mode
        this.uiManager.toggleLoginView(true);

        console.log('Faculty Connect App initialized successfully');
    }

    // Set up real-time updates
    setupRealtimeUpdates() {
        this.facultyManager.setupRealtimeUpdates(() => {
            if (this.currentUser) {
                this.uiManager.renderFacultyDirectory(this.currentUser);
            }
        });
    }

    // Handle Login
    handleLogin(username, password) {
        if (username === 'admin' && password === 'Password@123') {
            this.currentUser = { role: 'admin', name: 'Administrator' };
            this.uiManager.showNotification('Logged in as Administrator', 'success');
            this.uiManager.toggleLoginView(false);
            this.uiManager.updateUIForRole(this.currentUser);
            this.uiManager.renderFacultyDirectory(this.currentUser);
        } else {
            this.uiManager.showNotification('Invalid credentials', 'error');
        }
    }

    // Handle Guest Login
    handleGuestLogin() {
        this.currentUser = { role: 'guest', name: 'Guest User' };
        this.uiManager.showNotification('Welcome, Guest!', 'success');
        this.uiManager.toggleLoginView(false);
        this.uiManager.updateUIForRole(this.currentUser);
        this.uiManager.renderFacultyDirectory(this.currentUser);
    }

    // Handle Logout
    handleLogout() {
        this.currentUser = null;
        this.uiManager.toggleLoginView(true);
        this.uiManager.showNotification('Logged out successfully', 'info');
    }

    // Handle form submission
    async handleFormSubmit(e) {
        e.preventDefault();
        console.log('Form submitted');

        const formData = this.uiManager.getFormData();
        const errors = this.facultyManager.validateFormData(formData);
        const editFacultyId = document.getElementById('editFacultyId').value;

        if (errors.length > 0) {
            alert('Please fix the following errors:\n' + errors.join('\n'));
            return;
        }

        try {
            if (editFacultyId) {
                // Update existing faculty
                console.log('Updating faculty with ID:', editFacultyId);
                const success = await this.facultyManager.updateFaculty(editFacultyId, formData);
                if (success) {
                    this.uiManager.showNotification('Faculty member updated successfully!', 'success');
                }
            } else {
                // Add new faculty
                console.log('Adding new faculty');
                await this.facultyManager.addFaculty(formData);
                this.uiManager.showNotification('Faculty member added successfully!', 'success');
            }

            this.uiManager.renderFacultyDirectory(this.currentUser);
            this.uiManager.toggleView(false);
            this.uiManager.setFormToAddMode();
        } catch (error) {
            console.error('Error saving faculty:', error);
            this.uiManager.showNotification('Error saving faculty member. Please try again.', 'error');
        }
    }

    // Handle edit button click
    handleEditButton(facultyId) {
        console.log('Edit button clicked for faculty ID:', facultyId);
        this.uiManager.setFormToEditMode(facultyId);
        this.uiManager.toggleView(true);
    }

    // Handle delete button click
    handleDeleteButton(facultyId) {
        console.log('Delete button clicked for faculty ID:', facultyId);
        this.uiManager.showDeleteConfirmation(facultyId);
    }

    // Perform delete operation
    async performDelete() {
        if (this.facultyManager.facultyToDelete) {
            try {
                await this.facultyManager.deleteFaculty(this.facultyManager.facultyToDelete);
                this.uiManager.renderFacultyDirectory(this.currentUser);
                this.uiManager.toggleModal(false);
                this.uiManager.showNotification('Faculty member deleted successfully!', 'success');
            } catch (error) {
                this.uiManager.showNotification('Error deleting faculty member. Please try again.', 'error');
            }
        }
    }

    // Setup Event Listeners
    setupEventListeners() {
        console.log('Setting up event listeners...');

        // Login Form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            this.handleLogin(username, password);
        });

        // Guest Login
        document.getElementById('guestLoginBtn').addEventListener('click', () => {
            this.handleGuestLogin();
        });

        // Logout Button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Add Faculty Button
        document.getElementById('addFacultyBtn').addEventListener('click', () => {
            console.log('Add Faculty button clicked');
            this.uiManager.setFormToAddMode();
            this.uiManager.toggleView(true);
        });

        // Cancel Button
        document.getElementById('cancelBtn').addEventListener('click', () => {
            console.log('Cancel button clicked');
            this.uiManager.toggleView(false);
            this.uiManager.setFormToAddMode();
        });

        // Faculty Form Submission
        document.getElementById('facultyForm').addEventListener('submit', (e) => {
            this.handleFormSubmit(e);
        });

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.uiManager.handleSearchUI(e.target.value, this.currentUser);
        });

        // Clear search
        document.getElementById('clearSearch').addEventListener('click', () => {
            this.uiManager.clearSearchUI(this.currentUser);
        });

        // Event delegation for dynamically created buttons
        document.addEventListener('click', (e) => {
            const editButton = e.target.closest('.edit-btn');
            if (editButton) {
                const facultyId = editButton.dataset.facultyId;
                console.log('Edit button clicked via delegation, faculty ID:', facultyId);
                this.handleEditButton(facultyId);
                return;
            }

            const deleteButton = e.target.closest('.delete-btn');
            if (deleteButton) {
                const facultyId = deleteButton.dataset.facultyId;
                console.log('Delete button clicked via delegation, faculty ID:', facultyId);
                this.handleDeleteButton(facultyId);
                return;
            }
        });

        // Modal events
        document.getElementById('closeModal').addEventListener('click', () => {
            this.uiManager.toggleModal(false);
        });

        document.getElementById('cancelDelete').addEventListener('click', () => {
            this.uiManager.toggleModal(false);
        });

        document.getElementById('confirmDelete').addEventListener('click', () => {
            this.performDelete();
        });

        // Close modal when clicking outside
        document.getElementById('deleteModal').addEventListener('click', (e) => {
            if (e.target.id === 'deleteModal') {
                this.uiManager.toggleModal(false);
            }
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('deleteModal');
                if (!modal.classList.contains('hidden')) {
                    this.uiManager.toggleModal(false);
                }
            }
        });

        console.log('Event listeners setup complete');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM loaded, initializing Faculty Connect App...');
    window.app = new App();
});