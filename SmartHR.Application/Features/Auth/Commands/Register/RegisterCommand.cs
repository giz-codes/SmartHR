using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;
using SmartHR.Domain.Enums;

namespace SmartHR.Application.Features.Auth.Commands.Register;

public record RegisterCommand(
    string Email,
    string Password,
    string FirstName,
    string LastName,
    UserRole Role = UserRole.Employee,
    Guid? EmployeeId = null) : IRequest<AuthResponseDto>;

public class RegisterCommandHandler(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IJwtTokenService jwtTokenService,
    IUnitOfWork unitOfWork,
    IRepository<Employee> employeeRepository) : IRequestHandler<RegisterCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        if (await userRepository.EmailExistsAsync(request.Email, cancellationToken))
        {
            throw new InvalidOperationException("Bu e-posta adresi zaten kayıtlı.");
        }

        if (request.EmployeeId.HasValue &&
            !await employeeRepository.ExistsAsync(request.EmployeeId.Value, cancellationToken))
        {
            throw new InvalidOperationException("Bağlanmak istenen çalışan bulunamadı.");
        }

        var user = new User
        {
            Email = request.Email.Trim().ToLowerInvariant(),
            PasswordHash = passwordHasher.Hash(request.Password),
            FirstName = request.FirstName,
            LastName = request.LastName,
            Role = request.Role,
            EmployeeId = request.EmployeeId
        };

        await userRepository.AddAsync(user, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var token = jwtTokenService.GenerateToken(user.Id, user.Email, [user.Role.ToString()]);

        return new AuthResponseDto(
            user.Id,
            user.Email,
            user.FirstName,
            user.LastName,
            user.Role.ToString(),
            user.EmployeeId,
            token);
    }
}
