using backend.Models;

namespace backend.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (context.Users.Any()) return;

        // Seed Users
        var users = new List<User>
        {
            new User
            {
                Name = "Aryan Kumar",
                Email = "aryan.kumar@campus.edu",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("password"),
                Role = UserRole.User,
                Initials = "AK",
                Department = "Computer Science",
                RollNo = "2021CS001"
            },
            new User
            {
                Name = "Admin User",
                Email = "admin@campus.edu",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                Role = UserRole.Admin,
                Initials = "AU",
                Department = "Administration"
            },
            new User
            {
                Name = "Priya Nair",
                Email = "priya.nair@campus.edu",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("password"),
                Role = UserRole.User,
                Initials = "PN",
                Department = "Electronics",
                RollNo = "2021EC045"
            },
            new User
            {
                Name = "Rohan Mehta",
                Email = "rohan.mehta@campus.edu",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("password"),
                Role = UserRole.User,
                Initials = "RM",
                Department = "Mechanical",
                RollNo = "2021ME078"
            }
        };

        context.Users.AddRange(users);
        await context.SaveChangesAsync();

        // Seed Complaints
        var complaints = new List<Complaint>
        {
            new Complaint
            {
                Id = "CMP-2024-047",
                Title = "Wi-Fi not working in Block C dormitory — 3rd floor",
                Description = "Internet connectivity in Block C, 3rd floor dormitory has been completely down for the past 4 days. Approximately 45 students are affected and unable to attend their online classes, access course materials, or submit assignments. This is critically impacting academic performance.",
                Category = ComplaintCategory.ITInfrastructure,
                Priority = ComplaintPriority.High,
                Status = ComplaintStatus.InProgress,
                Location = "Block C — 3rd Floor",
                RaisedBy = "Aryan Kumar",
                RaisedByInitials = "AK",
                AssignedTo = "John D. (IT)",
                CreatedAt = DateTime.UtcNow.AddDays(-3),
                UpdatedAt = DateTime.UtcNow.AddDays(-2),
                Attachments = 2
            },
            new Complaint
            {
                Id = "CMP-2024-051",
                Title = "Broken water dispenser near the library entrance",
                Description = "The dispenser has been leaking for a week, creating a slippery hazard for students passing by.",
                Category = ComplaintCategory.Facilities,
                Priority = ComplaintPriority.Medium,
                Status = ComplaintStatus.Open,
                Location = "Library Entrance",
                RaisedBy = "Aryan Kumar",
                RaisedByInitials = "AK",
                CreatedAt = DateTime.UtcNow.AddDays(-2),
                UpdatedAt = DateTime.UtcNow.AddDays(-2)
            },
            new Complaint
            {
                Id = "CMP-2024-039",
                Title = "Wrong grade entry in portal for semester 3 exam",
                Description = "Grade was entered as D instead of B+. Required rectification in official records.",
                Category = ComplaintCategory.Academic,
                Priority = ComplaintPriority.Low,
                Status = ComplaintStatus.Resolved,
                Location = "CS Department",
                RaisedBy = "Aryan Kumar",
                RaisedByInitials = "AK",
                AssignedTo = "S. Raj",
                CreatedAt = DateTime.UtcNow.AddDays(-9),
                UpdatedAt = DateTime.UtcNow.AddDays(-4)
            },
            new Complaint
            {
                Id = "CMP-2024-043",
                Title = "Projector malfunction in Lecture Hall 4",
                Description = "The projector in LH-4 keeps overheating and shutting off mid-lecture.",
                Category = ComplaintCategory.ITInfrastructure,
                Priority = ComplaintPriority.High,
                Status = ComplaintStatus.Open,
                Location = "Lecture Hall 4",
                RaisedBy = "Priya Nair",
                RaisedByInitials = "PN",
                AssignedTo = "M. Raj",
                CreatedAt = DateTime.UtcNow.AddDays(-5),
                UpdatedAt = DateTime.UtcNow.AddDays(-5)
            },
            new Complaint
            {
                Id = "CMP-2024-035",
                Title = "Elevator out of service — Hostel Block B",
                Description = "The elevator in Block B has been non-functional for 2 weeks. Elderly staff and students with disabilities are severely affected.",
                Category = ComplaintCategory.Hostel,
                Priority = ComplaintPriority.Medium,
                Status = ComplaintStatus.InProgress,
                Location = "Hostel Block B",
                RaisedBy = "Rohan Mehta",
                RaisedByInitials = "RM",
                AssignedTo = "P. Kumar",
                CreatedAt = DateTime.UtcNow.AddDays(-11),
                UpdatedAt = DateTime.UtcNow.AddDays(-6)
            }
        };

        context.Complaints.AddRange(complaints);
        await context.SaveChangesAsync();

        // Seed Comments
        var comments = new List<Comment>
        {
            new Comment
            {
                Author = "System",
                Role = CommentRole.System,
                Initials = "SY",
                Text = "Status changed from Open → In Progress by Admin (Feb 19, 2024, 09:14 AM)",
                ComplaintId = "CMP-2024-047",
                Timestamp = DateTime.UtcNow.AddDays(-2).AddHours(-5)
            },
            new Comment
            {
                Author = "John D.",
                Role = CommentRole.Admin,
                Initials = "JD",
                Text = "We have escalated this to our network team. A technician is scheduled to visit Block C tomorrow morning between 8–10 AM. Please ensure dormitory access is available.",
                ComplaintId = "CMP-2024-047",
                Timestamp = DateTime.UtcNow.AddDays(-2).AddHours(-4)
            },
            new Comment
            {
                Author = "Aryan Kumar",
                Role = CommentRole.User,
                Initials = "AK",
                Text = "This has been affecting our entire floor. We have 3 online exams this week. Please prioritize urgently.",
                ComplaintId = "CMP-2024-047",
                Timestamp = DateTime.UtcNow.AddDays(-3).AddHours(-2)
            },
            new Comment
            {
                Author = "Aryan Kumar",
                Role = CommentRole.User,
                Initials = "AK",
                Text = "Complaint submitted. The dispenser seems to have a broken valve.",
                ComplaintId = "CMP-2024-051",
                Timestamp = DateTime.UtcNow.AddDays(-2)
            },
            new Comment
            {
                Author = "S. Raj",
                Role = CommentRole.Admin,
                Initials = "SR",
                Text = "Grade has been corrected in the system. Please check your portal.",
                ComplaintId = "CMP-2024-039",
                Timestamp = DateTime.UtcNow.AddDays(-4)
            }
        };

        context.Comments.AddRange(comments);
        await context.SaveChangesAsync();
    }
}
