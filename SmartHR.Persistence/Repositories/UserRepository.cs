using Microsoft.EntityFrameworkCore;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;
using SmartHR.Persistence.Context;

namespace SmartHR.Persistence.Repositories;

public class UserRepository(SmartHRDbContext context) : IUserRepository
{
    public async Task<UserLookup?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        return await context.Users
            .AsNoTracking()
            .Where(u => u.Email == email)
            .Select(u => new UserLookup(
                u.Id,
                u.Email,
                u.PasswordHash,
                u.FirstName,
                u.LastName,
                u.Role,
                u.EmployeeId,
                u.IsActive))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<UserLookup?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await context.Users
            .AsNoTracking()
            .Where(u => u.Id == id)
            .Select(u => new UserLookup(
                u.Id,
                u.Email,
                u.PasswordHash,
                u.FirstName,
                u.LastName,
                u.Role,
                u.EmployeeId,
                u.IsActive))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<string?> GetDepartmentNameAsync(Guid? employeeId, CancellationToken cancellationToken = default)
    {
        if (employeeId is null)
        {
            return null;
        }

        return await context.Employees
            .AsNoTracking()
            .Where(e => e.Id == employeeId)
            .Select(e => e.Department.Name)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public Task<bool> EmailExistsForOtherUserAsync(string email, Guid userId, CancellationToken cancellationToken = default)
    {
        return context.Users.AnyAsync(u => u.Email == email && u.Id != userId, cancellationToken);
    }

    public async Task UpdateProfileAsync(
        Guid userId,
        string firstName,
        string lastName,
        string email,
        CancellationToken cancellationToken = default)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new InvalidOperationException("Kullanıcı bulunamadı.");

        user.FirstName = firstName;
        user.LastName = lastName;
        user.Email = email;
        user.UpdatedDate = DateTime.UtcNow;
    }

    public Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default)
    {
        return context.Users.AnyAsync(u => u.Email == email, cancellationToken);
    }

    public async Task AddAsync(User user, CancellationToken cancellationToken = default)
    {
        await context.Users.AddAsync(user, cancellationToken);
    }

    public async Task UpdatePasswordHashAsync(
        Guid userId,
        string passwordHash,
        CancellationToken cancellationToken = default)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new InvalidOperationException("Kullanıcı bulunamadı.");

        user.PasswordHash = passwordHash;
        user.UpdatedDate = DateTime.UtcNow;
    }
}
