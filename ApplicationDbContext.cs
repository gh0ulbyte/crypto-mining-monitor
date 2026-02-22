using Microsoft.EntityFrameworkCore;
using CoinBoxMining.Core.Entities;

namespace CoinBoxMining.Infrastructure.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Miner> Miners { get; set; }
    public DbSet<Pool> Pools { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configuración de User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.Role).HasDefaultValue("Cliente");
        });

        // Configuración de Miner
        modelBuilder.Entity<Miner>(entity =>
        {
            entity.HasOne(m => m.Pool)
                .WithMany(p => p.Miners)
                .HasForeignKey(m => m.PoolId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(m => m.User)
                .WithMany(u => u.Miners)
                .HasForeignKey(m => m.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Configuración de Pool
        modelBuilder.Entity<Pool>(entity =>
        {
            entity.HasOne(p => p.User)
                .WithMany(u => u.Pools)
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Seed data
        SeedData(modelBuilder);
    }

    private void SeedData(ModelBuilder modelBuilder)
    {
        // Usuario Admin por defecto
        // Nota: El hash se genera en tiempo de ejecución, no en migración
        // Para producción, crear el usuario manualmente o usar un script de inicialización
    }
}

