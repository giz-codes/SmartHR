using MediatR;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Employees.Commands.DeleteEmployee;

/// <summary>
/// Çalışanı kalıcı olarak siler. İzin talepleri veritabanında cascade ile,
/// çalışana ait performans değerlendirmeleri burada açıkça silinir; bağlı
/// kullanıcı hesabının EmployeeId alanı veritabanında NULL'a çekilir.
/// Başka çalışanları değerlendirmiş bir çalışan, o kayıtları bozmamak için silinmez.
/// </summary>
public record DeleteEmployeeCommand(Guid Id) : IRequest<bool>;

public class DeleteEmployeeCommandHandler(
    IRepository<Employee> employeeRepository,
    IRepository<PerformanceReview> reviewRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<DeleteEmployeeCommand, bool>
{
    public async Task<bool> Handle(DeleteEmployeeCommand request, CancellationToken cancellationToken)
    {
        var employee = await employeeRepository.GetByIdAsync(request.Id, cancellationToken);
        if (employee is null)
        {
            return false;
        }

        var givenToOthers = await reviewRepository.FindAsync(
            r => r.ReviewerId == request.Id && r.EmployeeId != request.Id,
            cancellationToken);
        if (givenToOthers.Count > 0)
        {
            throw new InvalidOperationException(
                "Bu çalışan başka çalışanlar için performans değerlendirmesi yapmış; kayıtların bütünlüğü için silinemez. Bunun yerine pasife alabilirsiniz.");
        }

        var ownReviews = await reviewRepository.FindAsync(
            r => r.EmployeeId == request.Id || r.ReviewerId == request.Id,
            cancellationToken);
        foreach (var review in ownReviews)
        {
            await reviewRepository.DeleteAsync(review, cancellationToken);
        }

        await employeeRepository.DeleteAsync(employee, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}
