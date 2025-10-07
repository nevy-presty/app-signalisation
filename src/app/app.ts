import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate } from '@angular/animations';
import * as L from 'leaflet';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('500ms', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class AppComponent implements AfterViewInit {
  
  @ViewChild('map') mapContainer!: ElementRef;
  private map!: L.Map;
  private marker: L.Marker | null = null;

  public reports: any[] = [];

  report = {
    type: 'dechets',
    description: '',
    photoUrl: '',
    location: null as L.LatLng | null
  };

  ngAfterViewInit(): void {
    this.initMap();
    this.loadReports();
    this.displayReports();
  }

    private initMap(): void {
    this.map = L.map(this.mapContainer.nativeElement).setView([48.8566, 2.3522], 13);
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      noWrap: true // <-- AJOUTEZ CETTE LIGNE
    });
    tiles.addTo(this.map);
    this.map.on('click', (e: any) => this.onMapClick(e.latlng));
  }

  private onMapClick(latlng: L.LatLng): void {
    if (this.marker) this.map.removeLayer(this.marker);
    this.marker = L.marker(latlng).addTo(this.map).bindPopup("Localisation du signalement").openPopup();
    this.report.location = latlng;
  }

  onSubmit(): void {
    if (!this.report.location || !this.report.description) {
      alert('Veuillez remplir la description et cliquer sur la carte.');
      return;
    }
    const reportToSave = { ...this.report, date: new Date() };
    let reports = JSON.parse(localStorage.getItem('env_reports') || '[]');
    reports.push(reportToSave);
    localStorage.setItem('env_reports', JSON.stringify(reports));
    alert('Signalement enregistré !');
    this.resetForm();
    this.loadReports();
    this.displayReports();
  }

  deleteReport(index: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce signalement ?')) {
      this.reports.splice(index, 1);
      localStorage.setItem('env_reports', JSON.stringify(this.reports));
      this.displayReports();
      alert('Signalement supprimé.');
    }
  }

  private resetForm(): void {
    this.report = { type: 'dechets', description: '', photoUrl: '', location: null };
    if (this.marker) {
      this.map.removeLayer(this.marker);
      this.marker = null;
    }
  }

  private loadReports(): void {
    const savedReports = localStorage.getItem('env_reports');
    if (savedReports) this.reports = JSON.parse(savedReports);
  }

  private displayReports(): void {
    this.map.eachLayer((layer) => {
        if (layer instanceof L.Marker) this.map.removeLayer(layer);
    });
    this.reports.forEach(report => {
      const reportMarker = L.marker([report.location.lat, report.location.lng]);
      reportMarker.bindPopup(`<b>Type: ${report.type}</b><br>${report.description}<br><small>Signalé le: ${new Date(report.date).toLocaleDateString()}</small>`);
      reportMarker.addTo(this.map);
    });
  }
}