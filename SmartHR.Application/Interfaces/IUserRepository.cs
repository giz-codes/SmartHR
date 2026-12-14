namespace SmartHR.Application.Interfaces;

public interface IUserRepository
{
    Task<UserLookup?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task<UserLookup?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<string?> GetDepartmentNameAsync(Guid? employeeId, CancellationToken cancellationToken = default);
    Task<bool> EmailExistsForOtherUserAsync(string email, Guid userId, CancellationToken cancellationToken = default);
    Task UpdateProfileAsync(Guid userId, string firstName, string lastName, string email, CancellationToken cancellationToken = default);
    Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default);
    Task AddAsync(Domain.Entities.User user, CancellationToken cancellationToken = default);
    Task UpdatePasswordHashAsync(Guid userId, string passwordHash, CancellationToken cancellationToken = default);
}

public record UserLookup(
    Guid Id,
    string Email,
    string PasswordHash,
    string FirstName,
    string LastName,
    Domain.Enums.UserRole Role,
    Guid? EmployeeId,
    bool IsActive);
