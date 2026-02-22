using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CoinBoxMining.Core.Entities;

public class Miner
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(50)]
    public string Model { get; set; } = string.Empty; // Antminer S21+, etc.
    
    [MaxLength(50)]
    public string SerialNumber { get; set; } = string.Empty;
    
    [MaxLength(50)]
    public string IpAddress { get; set; } = string.Empty;
    
    public decimal Hashrate { get; set; } // TH/s
    
    public decimal Temperature { get; set; } // Celsius
    
    [MaxLength(20)]
    public string Status { get; set; } = "inactive"; // active, inactive, error
    
    public decimal Uptime { get; set; } // Porcentaje
    
    public int? PoolId { get; set; }
    
    public int? UserId { get; set; } // Cliente propietario
    
    public DateTime LastUpdate { get; set; } = DateTime.UtcNow;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Relaciones
    [ForeignKey(nameof(PoolId))]
    public virtual Pool? Pool { get; set; }
    
    [ForeignKey(nameof(UserId))]
    public virtual User? User { get; set; }
}

