using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHR.Domain.Entities;

namespace SmartHR.Persistence.Configurations;

public class PerformanceReviewConfiguration : IEntityTypeConfiguration<PerformanceReview>
{
    public void Configure(EntityTypeBuilder<PerformanceReview> builder)
    {
        builder.ToTable("PerformanceReviews");

        builder.HasKey(p => p.Id);

        builder.Property(p => p.Score)
            .IsRequired();

        builder.ToTable(t => t.HasCheckConstraint(
            "CK_PerformanceReviews_Score",
            "[Score] >= 1 AND [Score] <= 10"));

        builder.Property(p => p.Comments)
            .HasMaxLength(2000);
    }
}
