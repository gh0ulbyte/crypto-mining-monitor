using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BCrypt.Net;
using CoinBoxMining.Core.Entities;
using CoinBoxMining.Infrastructure.Data;

namespace CoinBoxMining.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InitController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<InitController> _logger;

    public InitController(ApplicationDbContext context, ILogger<InitController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpPost("admin")]
    public async Task<ActionResult> InitializeAdmin()
    {
        // Verificar si ya existe un admin
        var existingAdmin = await _context.Users
            .FirstOrDefaultAsync(u => u.Role == "Admin");

        if (existingAdmin != null)
        {
            return BadRequest(new { message = "Ya existe un usuario administrador" });
        }

        var admin = new User
        {
            Email = "admin@coinbox.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            FirstName = "Admin",
            LastName = "CoinBox",
            Role = "Admin",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(admin);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Usuario administrador creado: {Email}", admin.Email);

        return Ok(new 
        { 
            message = "Usuario administrador creado exitosamente",
            email = admin.Email,
            password = "Admin123!",
            warning = "⚠️ Cambia la contraseña en producción"
        });
    }

    [HttpPost("seed-data")]
    public async Task<ActionResult> SeedInitialData()
    {
        // Crear pools si no existen
        if (!await _context.Pools.AnyAsync())
        {
            var pools = new List<Pool>
            {
                new Pool
                {
                    Name = "Pool 1",
                    Url = "stratum+tcp://pool1.example.com:3333",
                    WalletAddress = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
                    Hashrate = 200,
                    Workers = 10,
                    Earnings = 0.1m,
                    IsActive = true,
                    LastUpdate = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                },
                new Pool
                {
                    Name = "Pool 2",
                    Url = "stratum+tcp://pool2.example.com:3333",
                    WalletAddress = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4",
                    Hashrate = 150,
                    Workers = 8,
                    Earnings = 0.05m,
                    IsActive = true,
                    LastUpdate = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                }
            };

            _context.Pools.AddRange(pools);
            await _context.SaveChangesAsync();

            // Crear mineros
            var random = new Random();
            var miners = new List<Miner>();

            for (int i = 1; i <= 10; i++)
            {
                var pool = pools[random.Next(pools.Count)];
                miners.Add(new Miner
                {
                    Name = $"Antminer S21+ #{i}",
                    Model = "Antminer S21+",
                    SerialNumber = $"SN{i:D6}",
                    IpAddress = $"192.168.1.{100 + i}",
                    Hashrate = random.Next(50, 150),
                    Temperature = random.Next(60, 80),
                    Status = random.NextDouble() > 0.1 ? "active" : "inactive",
                    Uptime = random.Next(50, 100),
                    PoolId = pool.Id,
                    LastUpdate = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                });
            }

            _context.Miners.AddRange(miners);
            await _context.SaveChangesAsync();

            return Ok(new 
            { 
                message = "Datos iniciales creados",
                pools = pools.Count,
                miners = miners.Count
            });
        }

        return BadRequest(new { message = "Ya existen datos en la base de datos" });
    }
}

