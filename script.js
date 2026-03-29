                                                                                                                    const links = document.querySelectorAll('.nav-links li');

links.forEach(link => {
    link.addEventListener('click', function() {
        // Remove active class from all
        links.forEach(l => l.classList.remove('active'));
        // Add to the clicked one
        this.classList.add('active');
    });
});