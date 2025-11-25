// UI Management Class
class UIManager {
    constructor(facultyManager) {
        this.facultyManager = facultyManager;
    }

    // Render Faculty Directory
    renderFacultyDirectory(currentUser) {
        const grid = document.getElementById('facultyGrid');
        const filteredFaculty = this.facultyManager.getFilteredFaculty();

        grid.innerHTML = '';

        if (filteredFaculty.length === 0) {
            this.showEmptyState(grid);
            return;
        }

        filteredFaculty.forEach(faculty => {
            const card = this.createFacultyCard(faculty, currentUser);
            grid.appendChild(card);
        });

        this.updateSearchStats();
    }

    // Toggle Login View
    toggleLoginView(show) {
        const loginSection = document.getElementById('loginSection');
        const mainHeader = document.getElementById('mainHeader');
        const mainContent = document.getElementById('mainContent');
        const mainFooter = document.getElementById('mainFooter');

        if (show) {
            loginSection.classList.remove('hidden');
            mainHeader.classList.add('hidden');
            mainContent.classList.add('hidden');
            mainFooter.classList.add('hidden');
        } else {
            loginSection.classList.add('hidden');
            mainHeader.classList.remove('hidden');
            mainContent.classList.remove('hidden');
            mainFooter.classList.remove('hidden');
        }
    }

    // Update UI based on user role
    updateUIForRole(currentUser) {
        const addFacultyBtn = document.getElementById('addFacultyBtn');
        const userWelcome = document.getElementById('userWelcome');

        if (currentUser) {
            userWelcome.textContent = `Welcome, ${currentUser.name}`;
            if (currentUser.role === 'admin') {
                addFacultyBtn.classList.remove('hidden');
            } else {
                addFacultyBtn.classList.add('hidden');
            }
        }
    }

    // Update search results count
    updateSearchStats() {
        const statsElement = document.getElementById('searchResultsCount');
        const totalFaculty = this.facultyManager.getAllFaculty().length;
        const filteredFaculty = this.facultyManager.getFilteredFaculty();

        if (this.facultyManager.currentSearchQuery && filteredFaculty.length !== totalFaculty) {
            statsElement.textContent = `Showing ${filteredFaculty.length} of ${totalFaculty} faculty members`;
        } else {
            statsElement.textContent = `${totalFaculty} faculty members`;
        }
    }

    // Show empty state when no faculty members
    showEmptyState(container) {
        const isSearching = this.facultyManager.currentSearchQuery.trim() !== '';

        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-${isSearching ? 'search' : 'users'}"></i>
                <h3>${isSearching ? 'No Matching Faculty Found' : 'No Faculty Members Added'}</h3>
                <p>${isSearching ? 'Try adjusting your search terms' : 'Click the "Add Faculty" button to add your first faculty member.'}</p>
            </div>
        `;
    }

    // Create Faculty Card
    createFacultyCard(faculty, currentUser) {
        const card = document.createElement('div');
        card.className = 'faculty-card';

        let actionButtons = '';
        if (currentUser && currentUser.role === 'admin') {
            actionButtons = `
                <button class="edit-btn" data-faculty-id="${faculty.id}" title="Edit faculty member">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" data-faculty-id="${faculty.id}" title="Delete faculty member">
                    <i class="fas fa-trash"></i>
                </button>
            `;
        }

        card.innerHTML = `
            <div class="card-header">
                <div class="faculty-name">${faculty.name}</div>
                <div class="faculty-department">${faculty.department}</div>
                ${actionButtons}
            </div>
            <div class="card-body">
                <div class="faculty-detail">
                    <i class="fas fa-envelope"></i>
                    <span>${faculty.email}</span>
                </div>
                <div class="faculty-detail">
                    <i class="fas fa-phone"></i>
                    <span>${faculty.phone}</span>
                </div>
                <div class="faculty-detail">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${faculty.office}</span>
                </div>
                <div class="faculty-detail">
                    <i class="fas fa-book"></i>
                    <span>${faculty.subjects}</span>
                </div>
            </div>
        `;
        return card;
    }

    // Toggle between form and directory views
    toggleView(showForm) {
        const formSection = document.getElementById('facultyFormSection');
        const directorySection = document.getElementById('facultyDirectory');

        if (showForm) {
            formSection.classList.remove('hidden');
            directorySection.classList.add('hidden');
        } else {
            formSection.classList.add('hidden');
            directorySection.classList.remove('hidden');
        }
    }

    // Set form to add mode
    setFormToAddMode() {
        document.getElementById('formTitle').textContent = 'Add New Faculty';
        document.getElementById('submitBtn').textContent = 'Add Faculty';
        document.getElementById('editFacultyId').value = '';
        this.resetForm();
    }

    // Set form to edit mode
    setFormToEditMode(facultyId) {
        const faculty = this.facultyManager.getFacultyById(facultyId);
        if (!faculty) return;

        document.getElementById('formTitle').textContent = 'Edit Faculty Member';
        document.getElementById('submitBtn').textContent = 'Update Faculty';
        document.getElementById('editFacultyId').value = faculty.id;

        document.getElementById('name').value = faculty.name;
        document.getElementById('department').value = faculty.department;
        document.getElementById('email').value = faculty.email;
        document.getElementById('phone').value = faculty.phone;
        document.getElementById('office').value = faculty.office;
        document.getElementById('subjects').value = faculty.subjects;
    }

    // Show/hide modal
    toggleModal(show) {
        const modal = document.getElementById('deleteModal');
        if (show) {
            modal.classList.remove('hidden');
        } else {
            modal.classList.add('hidden');
            this.facultyManager.facultyToDelete = null;
        }
    }

    // Show delete confirmation
    showDeleteConfirmation(facultyId) {
        const faculty = this.facultyManager.getFacultyById(facultyId);
        if (!faculty) return;

        this.facultyManager.facultyToDelete = facultyId;
        document.getElementById('facultyToDeleteName').textContent = faculty.name;
        this.toggleModal(true);
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Simple notification - can be enhanced with toast notifications
        alert(message);
    }

    // Handle search UI
    handleSearchUI(query, currentUser) {
        this.facultyManager.handleSearch(query);
        this.renderFacultyDirectory(currentUser);

        const clearButton = document.getElementById('clearSearch');
        if (query.trim()) {
            clearButton.classList.remove('hidden');
        } else {
            clearButton.classList.add('hidden');
        }
    }

    // Clear search UI
    clearSearchUI(currentUser) {
        document.getElementById('searchInput').value = '';
        this.facultyManager.clearSearch();
        this.renderFacultyDirectory(currentUser);
        document.getElementById('clearSearch').classList.add('hidden');
    }

    // Reset form
    resetForm() {
        document.getElementById('facultyForm').reset();
    }

    // Get form data
    getFormData() {
        return {
            name: document.getElementById('name').value,
            department: document.getElementById('department').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            office: document.getElementById('office').value,
            subjects: document.getElementById('subjects').value
        };
    }

    // Update search clear button visibility
    updateSearchClearButton() {
        const searchInput = document.getElementById('searchInput');
        const clearButton = document.getElementById('clearSearch');

        if (searchInput.value.trim()) {
            clearButton.classList.remove('hidden');
        } else {
            clearButton.classList.add('hidden');
        }
    }
}