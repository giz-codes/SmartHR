using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Constants;

namespace SmartHR.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.All)]
public class SettingsController(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IUnitOfWork unitOfWork) : ControllerBase
{
    /// <summary>Oturum açmış kullanıcının profil bilgilerini döndürür.</summary>
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile(CancellationToken cancellationToken)
    {
        var user = await GetCurrentUserAsync(cancellationToken);
        return user is null
            ? NotFound(new { message = "Kullanıcı bulunamadı." })
            : Ok(await MapProfileAsync(user, cancellationToken));
    }

    /// <summary>Ad, soyad ve e-posta bilgisini günceller.</summary>
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] UpdateProfileRequest request,
        CancellationToken cancellationToken)
    {
        var user = await GetCurrentUserAsync(cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "Kullanıcı bulunamadı." });
        }

        var fullName = (request.FullName ?? string.Empty).Trim();
        var email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();

        if (fullName.Length == 0)
        {
            return BadRequest(new { message = "Ad soyad zorunludur." });
        }

        if (email.Length == 0 || !System.Net.Mail.MailAddress.TryCreate(email, out _))
        {
            return BadRequest(new { message = "Geçerli bir e-posta adresi giriniz." });
        }

        if (await userRepository.EmailExistsForOtherUserAsync(email, user.Id, cancellationToken))
        {
            return BadRequest(new { message = "Bu e-posta adresi başka bir kullanıcıya ait." });
        }

        var separator = fullName.LastIndexOf(' ');
        var firstName = separator > 0 ? fullName[..separator].Trim() : fullName;
        var lastName = separator > 0 ? fullName[(separator + 1)..].Trim() : string.Empty;

        await userRepository.UpdateProfileAsync(user.Id, firstName, lastName, email, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var updated = await userRepository.GetByIdAsync(user.Id, cancellationToken);
        return Ok(await MapProfileAsync(updated!, cancellationToken));
    }

    /// <summary>Mevcut şifreyi doğrular ve yeni şifreyi hash'leyerek kaydeder.</summary>
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(
        [FromBody] ChangePasswordRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.OldPassword) ||
            string.IsNullOrWhiteSpace(request.NewPassword) ||
            request.NewPassword != request.ConfirmPassword)
        {
            return BadRequest(new { message = "Şifre alanlarını kontrol edin." });
        }

        if (request.NewPassword.Length < 6)
        {
            return BadRequest(new { message = "Yeni şifre en az 6 karakter olmalıdır." });
        }

        var user = await GetCurrentUserAsync(cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "Kullanıcı bulunamadı." });
        }

        if (!passwordHasher.Verify(request.OldPassword, user.PasswordHash))
        {
            return BadRequest(new { message = "Mevcut şifre hatalı." });
        }

        await userRepository.UpdatePasswordHashAsync(
            user.Id,
            passwordHasher.Hash(request.NewPassword),
            cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return Ok(new { message = "Şifre başarıyla güncellendi." });
    }

    private async Task<UserLookup?> GetCurrentUserAsync(CancellationToken cancellationToken)
    {
        var subject = User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!Guid.TryParse(subject, out var userId))
        {
            return null;
        }

        var user = await userRepository.GetByIdAsync(userId, cancellationToken);
        return user is { IsActive: true } ? user : null;
    }

    private async Task<object> MapProfileAsync(UserLookup user, CancellationToken cancellationToken) => new
    {
        fullName = $"{user.FirstName} {user.LastName}".Trim(),
        firstName = user.FirstName,
        lastName = user.LastName,
        email = user.Email,
        role = user.Role.ToString(),
        department = await userRepository.GetDepartmentNameAsync(user.EmployeeId, cancellationToken)
    };

    public record UpdateProfileRequest(string? FullName, string? Email);
    public record ChangePasswordRequest(string OldPassword, string NewPassword, string ConfirmPassword);
}
