using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=careerflow.db"));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowFrontend");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    if (!db.Applications.Any())
    {
        db.Applications.Add(new JobApplication
        {
            Company = "Zocdoc",
            Role = "Software Engineer",
            Status = "Applied",
            Referral = true,
            AppliedDate = DateTime.Today,
            Notes = "Sample application"
        });

        db.SaveChanges();
    }
}

app.MapGet("/", () => "CareerFlow API is running");

app.MapGet("/api/applications", async (AppDbContext db) =>
    await db.Applications.OrderByDescending(a => a.AppliedDate).ToListAsync());

app.MapGet("/api/dashboard", async (AppDbContext db) =>
{
    var applications = await db.Applications.ToListAsync();

    return new
    {
        Total = applications.Count,
        Applied = applications.Count(a => a.Status == "Applied"),
        Interview = applications.Count(a => a.Status == "Interview"),
        Offer = applications.Count(a => a.Status == "Offer"),
        Rejected = applications.Count(a => a.Status == "Rejected"),
        Referrals = applications.Count(a => a.Referral)
    };
});

app.MapPost("/api/applications", async ([FromBody] JobApplication application, AppDbContext db) =>
{
    db.Applications.Add(application);
    await db.SaveChangesAsync();

    return Results.Created($"/api/applications/{application.Id}", application);
});

app.MapPut("/api/applications/{id}", async (int id, [FromBody] JobApplication updatedApplication, AppDbContext db) =>
{
    var application = await db.Applications.FindAsync(id);

    if (application == null)
    {
        return Results.NotFound();
    }

    application.Company = updatedApplication.Company;
    application.Role = updatedApplication.Role;
    application.Status = updatedApplication.Status;
    application.Referral = updatedApplication.Referral;
    application.AppliedDate = updatedApplication.AppliedDate;
    application.Notes = updatedApplication.Notes;

    await db.SaveChangesAsync();

    return Results.Ok(application);
});

app.MapDelete("/api/applications/{id}", async (int id, AppDbContext db) =>
{
    var application = await db.Applications.FindAsync(id);

    if (application == null)
    {
        return Results.NotFound();
    }

    db.Applications.Remove(application);
    await db.SaveChangesAsync();

    return Results.NoContent();
});

app.Run();

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<JobApplication> Applications => Set<JobApplication>();
}

public class JobApplication
{
    public int Id { get; set; }
    public string Company { get; set; } = "";
    public string Role { get; set; } = "";
    public string Status { get; set; } = "Applied";
    public bool Referral { get; set; }
    public DateTime AppliedDate { get; set; } = DateTime.Today;
    public string Notes { get; set; } = "";
}