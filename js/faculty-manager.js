// Faculty Data Storage with Firebase
class FacultyManager {
    constructor() {
        this.facultyMembers = [];
        this.currentSearchQuery = '';
        this.facultyToDelete = null;
    }

    // Load faculty data from Firebase Firestore
    async loadFacultyData() {
        try {
            const snapshot = await db.collection('facultyMembers').get();
            this.facultyMembers = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            console.log('Loaded faculty data from Firebase:', this.facultyMembers);
            return this.facultyMembers;
        } catch (error) {
            console.error('Error loading faculty data from Firebase:', error);
            return this.getDefaultFaculty();
        }
    }

    // Get default faculty members
    getDefaultFaculty() {
        return [
            {
                id: "default1",
                name: "Dr. Sarah Johnson",
                department: "Mathematics",
                email: "sarah.johnson@university.edu",
                phone: "+1 (555) 123-4567",
                office: "Building A, Room 301",
                subjects: "Calculus, Algebra"
            },
            {
                id: "default2",
                name: "Prof. Michael Chen",
                department: "Science",
                email: "michael.chen@university.edu",
                phone: "+1 (555) 123-4568",
                office: "Building B, Room 205",
                subjects: "Physics, Chemistry"
            }
        ];
    }

    // Add new faculty member to Firebase
    async addFaculty(facultyData) {
        try {
            const docRef = await db.collection('facultyMembers').add({
                ...facultyData,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            const newFaculty = {
                id: docRef.id,
                ...facultyData
            };
            
            this.facultyMembers.push(newFaculty);
            return newFaculty;
        } catch (error) {
            console.error('Error adding faculty to Firebase:', error);
            throw error;
        }
    }

    // Update faculty member in Firebase
    async updateFaculty(facultyId, facultyData) {
        try {
            await db.collection('facultyMembers').doc(facultyId).update({
                ...facultyData,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            const index = this.facultyMembers.findIndex(f => f.id === facultyId);
            if (index !== -1) {
                this.facultyMembers[index] = { 
                    ...this.facultyMembers[index], 
                    ...facultyData 
                };
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error updating faculty in Firebase:', error);
            throw error;
        }
    }

    // Delete faculty member from Firebase
    async deleteFaculty(facultyId) {
        try {
            await db.collection('facultyMembers').doc(facultyId).delete();
            this.facultyMembers = this.facultyMembers.filter(faculty => faculty.id !== facultyId);
        } catch (error) {
            console.error('Error deleting faculty from Firebase:', error);
            throw error;
        }
    }

    // Get faculty by ID
    getFacultyById(facultyId) {
        return this.facultyMembers.find(faculty => faculty.id === facultyId);
    }

    // Search faculty members
    searchFaculty(query) {
        if (!query.trim()) {
            return this.facultyMembers;
        }

        const searchTerm = query.toLowerCase().trim();
        return this.facultyMembers.filter(faculty => 
            faculty.name.toLowerCase().includes(searchTerm) ||
            faculty.department.toLowerCase().includes(searchTerm) ||
            faculty.subjects.toLowerCase().includes(searchTerm) ||
            faculty.email.toLowerCase().includes(searchTerm)
        );
    }

    // Get all faculty members
    getAllFaculty() {
        return this.facultyMembers;
    }

    // Get filtered faculty based on current search
    getFilteredFaculty() {
        if (this.currentSearchQuery) {
            return this.searchFaculty(this.currentSearchQuery);
        }
        return this.facultyMembers;
    }

    // Set up real-time updates from Firebase
    setupRealtimeUpdates(callback) {
        return db.collection('facultyMembers').onSnapshot((snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const exists = this.facultyMembers.some(f => f.id === change.doc.id);
                    if (!exists) {
                        this.facultyMembers.push({
                            id: change.doc.id,
                            ...change.doc.data()
                        });
                    }
                } else if (change.type === 'modified') {
                    const index = this.facultyMembers.findIndex(f => f.id === change.doc.id);
                    if (index !== -1) {
                        this.facultyMembers[index] = {
                            id: change.doc.id,
                            ...change.doc.data()
                        };
                    }
                } else if (change.type === 'removed') {
                    this.facultyMembers = this.facultyMembers.filter(f => f.id !== change.doc.id);
                }
            });
            
            if (callback) callback();
        }, (error) => {
            console.error('Error in real-time updates:', error);
        });
    }

    // Handle search
    handleSearch(query) {
        this.currentSearchQuery = query;
        return this.getFilteredFaculty();
    }

    // Clear search
    clearSearch() {
        this.currentSearchQuery = '';
        return this.facultyMembers;
    }

    // Validate form data
    validateFormData(formData) {
        const errors = [];
        
        if (!formData.name.trim()) errors.push('Name is required');
        if (!formData.department.trim()) errors.push('Department is required');
        if (!formData.email.trim()) errors.push('Email is required');
        if (!formData.phone.trim()) errors.push('Phone is required');
        if (!formData.office.trim()) errors.push('Office location is required');
        if (!formData.subjects.trim()) errors.push('Subjects are required');
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (formData.email.trim() && !emailRegex.test(formData.email)) {
            errors.push('Please enter a valid email address');
        }
        
        return errors;
    }
}