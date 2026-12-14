using SmartHR.Application.Interfaces;
using SmartHR.Persistence.Context;

namespace SmartHR.Persistence.Repositories;

public class UnitOfWork(SmartHRDbContext context) : IUnitOfWork
{
    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return context.SaveChangesAsync(cancellationToken);
    }

    public ValueTask DisposeAsync()
    {
        return context.DisposeAsync();
    }
}
